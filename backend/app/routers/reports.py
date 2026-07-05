import asyncio
from fastapi import APIRouter, Depends, HTTPException, status, BackgroundTasks, WebSocket, WebSocketDisconnect
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from backend.app.core.database import get_db, SessionLocal
from backend.app.models import Report, User, VolunteerAssignment, AuditLog
from backend.app.schemas import ReportCreate, ReportResponse, VolunteerAssignmentResponse
from backend.app.agents.engine import AIAgents
from backend.app.routers.deps import get_current_user, RoleChecker

router = APIRouter()

class ConnectionManager:
    def __init__(self):
        self.active_connections: Dict[int, List[WebSocket]] = {}
        self.history: Dict[int, List[dict]] = {}

    async def connect(self, report_id: int, websocket: WebSocket):
        await websocket.accept()
        if report_id not in self.active_connections:
            self.active_connections[report_id] = []
        self.active_connections[report_id].append(websocket)
        
        # Replay history
        if report_id in self.history:
            for msg in self.history[report_id]:
                await websocket.send_json(msg)
        
    def disconnect(self, report_id: int, websocket: WebSocket):
        if report_id in self.active_connections:
            self.active_connections[report_id].remove(websocket)
            if not self.active_connections[report_id]:
                del self.active_connections[report_id]

    async def broadcast(self, report_id: int, message: dict):
        if report_id not in self.history:
            self.history[report_id] = []
        self.history[report_id].append(message)
        
        if report_id in self.active_connections:
            for connection in self.active_connections[report_id]:
                try:
                    await connection.send_json(message)
                except Exception:
                    pass

manager = ConnectionManager()

async def run_orchestration_pipeline(report_id: int, db_session_factory):
    db = db_session_factory()
    try:
        report = db.query(Report).filter(Report.id == report_id).first()
        if not report:
            return
        
        # Step 1: Intake Agent
        await manager.broadcast(report_id, {
            "agent": "AI Report Intake Agent",
            "status": "processing",
            "log": "Analyzing distress description and extracting key parameters..."
        })
        await asyncio.sleep(1.5)
        
        intake_data = AIAgents.run_intake_agent(db, report.description, report.urgency)
        report.intake_summary = intake_data.get("summary", "")
        report.intake_instructions = intake_data.get("rescue_instructions", "")
        report.intake_confidence = intake_data.get("confidence_score", 0.8)
        report.duplicates = "None detected." if not intake_data.get("duplicate_detected") else "Possible duplicates flagged."
        db.commit()
        
        await manager.broadcast(report_id, {
            "agent": "AI Report Intake Agent",
            "status": "complete",
            "log": f"Intake completed. Confidence score: {report.intake_confidence}",
            "data": intake_data
        })
        
        # Step 2: Image Analysis Agent
        image_data = {}
        if report.photo_url:
            await manager.broadcast(report_id, {
                "agent": "AI Image Analysis Agent",
                "status": "processing",
                "log": f"Processing photo attachment: {report.photo_url}..."
            })
            await asyncio.sleep(1.5)
            
            image_data = AIAgents.run_image_analysis_agent(db, report.photo_url)
            await manager.broadcast(report_id, {
                "agent": "AI Image Analysis Agent",
                "status": "complete",
                "log": f"Image parsing complete. Estimated breed: {image_data.get('breed')}",
                "data": image_data
            })
        else:
            await manager.broadcast(report_id, {
                "agent": "AI Image Analysis Agent",
                "status": "complete",
                "log": "No image attachment found. Skipping visual analysis.",
                "data": {}
            })
            
        # Step 3: Triage Agent
        await manager.broadcast(report_id, {
            "agent": "AI Triage Agent",
            "status": "processing",
            "log": "Aggregating report and visual triage insights to determine urgency..."
        })
        await asyncio.sleep(1.5)
        
        triage_data = AIAgents.run_triage_agent(db, intake_data, image_data)
        report.triage_priority = triage_data.get("priority", "Medium")
        report.triage_reason = triage_data.get("reason", "")
        db.commit()
        
        await manager.broadcast(report_id, {
            "agent": "AI Triage Agent",
            "status": "complete",
            "log": f"Triage decision complete. Priority set to: {report.triage_priority}",
            "data": triage_data
        })
        
        # Step 4: Volunteer Assignment Agent
        await manager.broadcast(report_id, {
            "agent": "Volunteer Assignment Agent",
            "status": "processing",
            "log": "Mapping available field volunteers and computing dispatch metrics..."
        })
        await asyncio.sleep(1.5)
        
        volunteers = db.query(User).filter(User.role == "Volunteer", User.availability == True).all()
        assignment_data = AIAgents.run_volunteer_assignment_agent(db, report, volunteers)
        
        assigned_volunteer = None
        if assignment_data.get("assigned_volunteer_id"):
            vol_id = assignment_data["assigned_volunteer_id"]
            assignment = VolunteerAssignment(
                report_id=report.id,
                volunteer_id=vol_id,
                status="assigned",
                explanation=assignment_data.get("explanation", "")
            )
            db.add(assignment)
            
            volunteer = db.query(User).filter(User.id == vol_id).first()
            if volunteer:
                volunteer.workload += 1
                assigned_volunteer = volunteer.name
                
            report.status = "assigned"
            db.commit()
            
        audit = AuditLog(
            action="CREATE_REPORT",
            target_table="reports",
            target_id=report.id,
            details=f"New report triage prioritized: {report.triage_priority} priority by AI Triage."
        )
        db.add(audit)
        db.commit()
        
        await manager.broadcast(report_id, {
            "agent": "Volunteer Assignment Agent",
            "status": "complete",
            "log": f"Assigned to volunteer: {assigned_volunteer or 'None'}",
            "data": assignment_data
        })
        
    except Exception as e:
        db.rollback()
        await manager.broadcast(report_id, {
            "agent": "Pipeline Engine",
            "status": "error",
            "log": f"Async pipeline execution failed: {str(e)}"
        })
    finally:
        db.close()

@router.post("/", response_model=ReportResponse, status_code=status.HTTP_202_ACCEPTED)
def create_report(report_in: ReportCreate, background_tasks: BackgroundTasks, db: Session = Depends(get_db)):
    # 1. Create base report entry
    report = Report(
        reporter_name=report_in.reporter_name,
        contact=report_in.contact,
        location_lat=report_in.location_lat,
        location_lng=report_in.location_lng,
        description=report_in.description,
        medical_condition=report_in.medical_condition,
        urgency=report_in.urgency,
        photo_url=report_in.photo_url,
        status="pending"
    )
    db.add(report)
    db.commit()
    db.refresh(report)

    # 2. Trigger orchestration in background
    background_tasks.add_task(run_orchestration_pipeline, report.id, SessionLocal)

    return report

@router.websocket("/ws/orchestrator/{report_id}")
async def websocket_orchestrator(websocket: WebSocket, report_id: int):
    await manager.connect(report_id, websocket)
    try:
        while True:
            # Keep connection open and listen for client heartbeats or close messages
            await websocket.receive_text()
    except WebSocketDisconnect:
        manager.disconnect(report_id, websocket)

@router.get("/", response_model=List[ReportResponse])
def list_reports(db: Session = Depends(get_db)):
    return db.query(Report).order_by(Report.created_at.desc()).all()

@router.get("/{report_id}", response_model=ReportResponse)
def get_report(report_id: int, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Incident report not found")
    return report

@router.get("/{report_id}/assignment", response_model=VolunteerAssignmentResponse)
def get_report_assignment(report_id: int, db: Session = Depends(get_db)):
    assignment = db.query(VolunteerAssignment).filter(VolunteerAssignment.report_id == report_id).first()
    if not assignment:
        raise HTTPException(status_code=404, detail="Volunteer assignment not found for this report")
    return assignment

@router.post("/transcribe-call")
def transcribe_call(db: Session = Depends(get_db)):
    text = "Emergency call transcript: I am near the MG Road metro station next to the Chai tapri. There's a grey tabby kitten, looks like its tail is caught under a heavy iron girder. It's crying loudly. Please send help!"
    return {
        "transcript": text,
        "auto_fields": {
            "reporter_name": "Local Street Vendor (Seeded)",
            "contact": "Bangalore Helpline Redirect",
            "description": "Tabby kitten trapped under MG Road metro column with tail injury.",
            "urgency": "High",
            "photo_url": "https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=300"
        }
    }

@router.post("/{report_id}/simulate-route")
def simulate_route(report_id: int, db: Session = Depends(get_db)):
    report = db.query(Report).filter(Report.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Incident report not found")
    
    start_lat = 12.9716
    start_lng = 77.5946
    
    route_details = AIAgents.run_route_planner_agent(
        db, report_id, start_lat, start_lng, report.location_lat, report.location_lng
    )
    return route_details
