from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Dict, Any
from backend.app.core.database import get_db
from backend.app.models import Report, Animal, Adoption, User, AuditLog, ObservabilityLog
from backend.app.schemas import DashboardStats, AuditLogResponse, ObservabilityLogResponse
from backend.app.routers.deps import get_current_user, RoleChecker
from backend.app.agents.engine import AIAgents

router = APIRouter()

@router.get("/dashboard-stats", response_model=DashboardStats)
def get_dashboard_stats(db: Session = Depends(get_db)):
    # Calculate key counts
    animals_rescued = db.query(Animal).filter(Animal.status != "reported").count()
    pending_rescue = db.query(Report).filter(Report.status == "pending").count()
    
    # Medical cases (animals rehabilitating or requiring treatments)
    medical_cases = db.query(Animal).filter(Animal.status == "rehabilitating").count()
    available_adoption = db.query(Animal).filter(Animal.status == "available").count()
    adoption_requests = db.query(Adoption).count()
    
    # Counseling count
    pending_counseling = db.query(Adoption).filter(Adoption.status == "interview_ongoing").count()
    pending_verification = db.query(Adoption).filter(Adoption.status == "verification_pending").count()
    
    # Immunization/vaccination count (simulated)
    upcoming_vaccinations = 4  # seed default
    
    # Volunteer workload
    volunteers = db.query(User).filter(User.role == "Volunteer").all()
    workload_stats = []
    for v in volunteers:
        workload_stats.append({
            "volunteer_name": v.name,
            "active_tasks": v.workload,
            "availability": v.availability
        })
        
    # Recent audit logs
    recent_audits = db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(15).all()
    
    return {
        "animals_rescued": animals_rescued,
        "pending_rescue": pending_rescue,
        "medical_cases": medical_cases,
        "available_adoption": available_adoption,
        "adoption_requests": adoption_requests,
        "pending_counseling": pending_counseling,
        "pending_verification": pending_verification,
        "upcoming_vaccinations": upcoming_vaccinations,
        "volunteer_workload": workload_stats,
        "recent_audit_logs": recent_audits
    }

@router.get("/observability", response_model=List[ObservabilityLogResponse])
def get_observability_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["NGO Admin", "Super Admin", "Adoption Counselor"]))
):
    return db.query(ObservabilityLog).order_by(ObservabilityLog.timestamp.desc()).limit(50).all()

@router.get("/audit", response_model=List[AuditLogResponse])
def get_audit_logs(
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["NGO Admin", "Super Admin", "Adoption Counselor"]))
):
    return db.query(AuditLog).order_by(AuditLog.timestamp.desc()).limit(50).all()

@router.post("/evaluate-sandbox")
def evaluate_sandbox(payload: Dict[str, str], db: Session = Depends(get_db)):
    query = payload.get("query", "")
    evaluation = AIAgents.run_safety_guard_evaluation(db, query)
    return evaluation

