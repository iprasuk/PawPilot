from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from datetime import datetime
from typing import List, Dict, Any
from backend.app.core.database import get_db
from backend.app.models import Adoption, CounselingSession, HomeVerification, AuditLog, User, Animal
from backend.app.schemas import AdoptionCreate, AdoptionResponse, CounselingSessionResponse, CounselingSubmitMessage, HomeVerificationResponse, HomeVerificationSubmit
from backend.app.agents.engine import AIAgents
from backend.app.routers.deps import get_current_user, RoleChecker

router = APIRouter()

@router.post("/", response_model=AdoptionResponse)
def apply_for_adoption(adoption_in: AdoptionCreate, db: Session = Depends(get_db), current_user: User = Depends(get_current_user)):
    # Verify animal exists
    animal = db.query(Animal).filter(Animal.id == adoption_in.animal_id).first()
    if not animal:
        raise HTTPException(status_code=404, detail="Animal not found")
        
    # Check if adopter is guest, override with current user
    adopter_id = current_user.id
    
    # Create adoption request
    adoption = Adoption(
        adopter_id=adopter_id,
        animal_id=animal.id,
        status="interview_ongoing"
    )
    db.add(adoption)
    db.commit()
    db.refresh(adoption)
    
    # Seed counseling session with welcome message
    welcome_message = {
        "sender": "ai",
        "text": f"Hello {current_user.name}! I am your PawPilot AI Adoption Counselor. I'm excited to guide you through the process of adopting {animal.name or 'this pet'}. To help us make a good match, could you tell me a little bit about your household, family members, and if you have any other pets?",
        "timestamp": datetime.utcnow().isoformat()
    }
    
    counseling = CounselingSession(
        adoption_id=adoption.id,
        messages_json=[welcome_message],
        suitability_score=50,
        risk_score=10,
        strengths_json=[],
        weaknesses_json=[],
        follow_up_questions_json=["Do you have a secure yard/home?", "How many hours will the pet spend alone daily?"]
    )
    db.add(counseling)
    
    # Log audit
    audit = AuditLog(
        user_id=current_user.id,
        action="CREATE_ADOPTION_APPLICATION",
        target_table="adoptions",
        target_id=adoption.id,
        details=f"Adoption application submitted for animal ID {animal.id}."
    )
    db.add(audit)
    db.commit()
    db.refresh(adoption)
    
    return adoption

@router.get("/", response_model=List[AdoptionResponse])
def list_adoptions(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    if current_user.role == "Guest":
        return db.query(Adoption).filter(Adoption.adopter_id == current_user.id).all()
    return db.query(Adoption).all()

@router.get("/follow-up-alerts")
def get_follow_up_alerts(db: Session = Depends(get_db)):
    # Returns mock post-adoption follow-up survey alerts for monitor dashboard
    return [
        {
            "id": 1,
            "adopter_name": "Rajesh Kumar",
            "animal_name": "Sheru (Indie Street Dog)",
            "follow_up_period": "3-Day Check",
            "survey_feedback": "Sheru is vocalizing and barking constantly. The neighbors complained, and my roommate is feeling extremely overwhelmed and wants to return him.",
            "risk_level": "High",
            "suggested_action": "Schedule immediate phone counseling call to offer training guide and roommate negotiation tips."
        },
        {
            "id": 2,
            "adopter_name": "Kavitha Iyer",
            "animal_name": "Chinnu (Desi Kitten)",
            "follow_up_period": "1-Week Check",
            "survey_feedback": "Chinnu has settled in very well! She is playing and eating regularly. Already using the litter box without issues.",
            "risk_level": "Low",
            "suggested_action": "Send automated congratulations email and remind of upcoming vaccine booster in 3 weeks."
        }
    ]

@router.get("/{adoption_id}", response_model=AdoptionResponse)
def get_adoption(adoption_id: int, db: Session = Depends(get_db)):
    adoption = db.query(Adoption).filter(Adoption.id == adoption_id).first()
    if not adoption:
        raise HTTPException(status_code=404, detail="Adoption request not found")
    return adoption

@router.get("/{adoption_id}/counseling", response_model=CounselingSessionResponse)
def get_counseling_session(adoption_id: int, db: Session = Depends(get_db)):
    session = db.query(CounselingSession).filter(CounselingSession.adoption_id == adoption_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Counseling session not found for this adoption")
    return session

@router.post("/{adoption_id}/counseling/chat", response_model=CounselingSessionResponse)
def submit_counseling_chat(
    adoption_id: int,
    message_in: CounselingSubmitMessage,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    session = db.query(CounselingSession).filter(CounselingSession.adoption_id == adoption_id).first()
    if not session:
        raise HTTPException(status_code=404, detail="Counseling session not found")
        
    # Append user message
    messages = list(session.messages_json)
    messages.append({
        "sender": "user",
        "text": message_in.text,
        "timestamp": datetime.utcnow().isoformat()
    })
    
    # Run Counseling Agent pipeline
    ai_analysis = AIAgents.run_counseling_agent(db, messages, message_in.text)
    
    # Append AI message
    messages.append({
        "sender": "ai",
        "text": ai_analysis.get("reply", "Understood. Thank you for sharing."),
        "timestamp": datetime.utcnow().isoformat()
    })
    
    # Update counseling session fields
    session.messages_json = messages
    session.suitability_score = ai_analysis.get("suitability_score", session.suitability_score)
    session.risk_score = ai_analysis.get("risk_score", session.risk_score)
    session.strengths_json = ai_analysis.get("strengths", [])
    session.weaknesses_json = ai_analysis.get("weaknesses", [])
    session.follow_up_questions_json = ai_analysis.get("follow_up_questions", [])
    
    # Check if counseling interview is sufficiently long, progress status
    adoption = db.query(Adoption).filter(Adoption.id == adoption_id).first()
    if adoption and len(messages) >= 6 and adoption.status == "interview_ongoing":
        adoption.status = "verification_pending"
        
    db.commit()
    db.refresh(session)
    return session

@router.post("/{adoption_id}/verification", response_model=HomeVerificationResponse)
def submit_home_verification(
    adoption_id: int,
    verif_in: HomeVerificationSubmit,
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user)
):
    # Verify adoption
    adoption = db.query(Adoption).filter(Adoption.id == adoption_id).first()
    if not adoption:
        raise HTTPException(status_code=404, detail="Adoption request not found")
        
    # Run home verification checklist evaluator agent
    agent_evaluation = AIAgents.run_home_verification_agent(db, verif_in.volunteer_notes)
    
    verification = HomeVerification(
        adoption_id=adoption.id,
        inspector_id=current_user.id,
        checklist_json=verif_in.checklist_json,
        volunteer_notes=verif_in.volunteer_notes,
        recommendation=agent_evaluation.get("recommendation", verif_in.recommendation),
        status="completed",
        approved_at=datetime.utcnow()
    )
    db.add(verification)
    
    # Progress status
    adoption.status = "counselor_review"
    db.commit()
    db.refresh(verification)
    return verification

@router.post("/{adoption_id}/approve", response_model=AdoptionResponse)
def approve_adoption(
    adoption_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["NGO Admin", "Super Admin", "Adoption Counselor"]))
):
    adoption = db.query(Adoption).filter(Adoption.id == adoption_id).first()
    if not adoption:
        raise HTTPException(status_code=404, detail="Adoption request not found")
        
    # Apply human-in-the-loop approval constraint
    adoption.status = "approved"
    
    # Mark animal as adopted
    animal = db.query(Animal).filter(Animal.id == adoption.animal_id).first()
    if animal:
        animal.status = "adopted"
        
    # Log approval audit trail
    audit = AuditLog(
        user_id=current_user.id,
        action="APPROVE_ADOPTION",
        target_table="adoptions",
        target_id=adoption.id,
        details=f"Adoption approved by counselor/admin {current_user.name}. Status updated."
    )
    db.add(audit)
    db.commit()
    db.refresh(adoption)
    return adoption

@router.post("/{adoption_id}/reject", response_model=AdoptionResponse)
def reject_adoption(
    adoption_id: int,
    db: Session = Depends(get_db),
    current_user: User = Depends(RoleChecker(["NGO Admin", "Super Admin", "Adoption Counselor"]))
):
    adoption = db.query(Adoption).filter(Adoption.id == adoption_id).first()
    if not adoption:
        raise HTTPException(status_code=404, detail="Adoption request not found")
        
    adoption.status = "rejected"
    
    # Log rejection audit trail
    audit = AuditLog(
        user_id=current_user.id,
        action="REJECT_ADOPTION",
        target_table="adoptions",
        target_id=adoption.id,
        details=f"Adoption rejected by counselor/admin {current_user.name}."
    )
    db.add(audit)
    db.commit()
    db.refresh(adoption)
    return adoption


