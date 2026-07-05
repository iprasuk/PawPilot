from pydantic import BaseModel, EmailStr
from typing import Optional, List, Dict, Any
from datetime import datetime

# Token Schemas
class Token(BaseModel):
    access_token: str
    token_type: str

class TokenPayload(BaseModel):
    sub: Optional[int] = None

# User Schemas
class UserBase(BaseModel):
    email: EmailStr
    name: str
    role: str
    phone: Optional[str] = None
    availability: Optional[bool] = True

class UserCreate(UserBase):
    password: str

class UserResponse(UserBase):
    id: int
    workload: int
    created_at: datetime

    class Config:
        from_attributes = True

# Animal Schemas
class AnimalBase(BaseModel):
    name: Optional[str] = None
    type: str
    breed: Optional[str] = None
    breed_confidence: Optional[float] = None
    age: Optional[str] = None
    color: Optional[str] = None
    weight: Optional[str] = None
    health_estimate: Optional[str] = None
    visible_injuries: Optional[str] = None
    emergency_level: Optional[str] = None
    status: Optional[str] = "reported"
    story: Optional[str] = None
    medical_history: Optional[str] = None
    vaccination_history: Optional[str] = None
    temperament: Optional[str] = None
    compatibility_children: Optional[str] = "Unknown"
    compatibility_cats: Optional[str] = "Unknown"
    compatibility_dogs: Optional[str] = "Unknown"
    apartment_suitability: Optional[str] = "Unknown"
    special_needs: Optional[str] = None
    image_url: Optional[str] = None

class AnimalCreate(AnimalBase):
    pass

class AnimalResponse(AnimalBase):
    id: int
    created_at: datetime

    class Config:
        from_attributes = True

# Report Schemas
class ReportBase(BaseModel):
    reporter_name: str
    contact: str
    location_lat: float
    location_lng: float
    description: str
    medical_condition: Optional[str] = None
    urgency: Optional[str] = "Medium"
    photo_url: Optional[str] = None

class ReportCreate(ReportBase):
    pass

class ReportResponse(ReportBase):
    id: int
    status: str
    triage_priority: Optional[str] = None
    triage_reason: Optional[str] = None
    intake_summary: Optional[str] = None
    intake_instructions: Optional[str] = None
    intake_confidence: Optional[float] = None
    duplicates: Optional[str] = None
    created_at: datetime

    class Config:
        from_attributes = True

# Volunteer Assignment Schemas
class VolunteerAssignmentResponse(BaseModel):
    id: int
    report_id: int
    volunteer_id: int
    status: str
    explanation: Optional[str] = None
    assigned_at: datetime
    resolved_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Adoption Schemas
class AdoptionBase(BaseModel):
    animal_id: int
    adopter_id: Optional[int] = None

class AdoptionCreate(AdoptionBase):
    pass

class AdoptionResponse(BaseModel):
    id: int
    animal_id: int
    adopter_id: int
    status: str
    compatibility_score: Optional[int] = None
    matching_rationale: Optional[str] = None
    created_at: datetime
    animal: Optional[AnimalResponse] = None

    class Config:
        from_attributes = True

# Counseling Schemas
class CounselingMessage(BaseModel):
    sender: str  # user, ai
    text: str
    timestamp: Optional[datetime] = None

class CounselingSubmitMessage(BaseModel):
    text: str

class CounselingSessionResponse(BaseModel):
    id: int
    adoption_id: int
    messages_json: List[Dict[str, Any]]
    suitability_score: Optional[int] = None
    risk_score: Optional[int] = None
    strengths_json: List[str]
    weaknesses_json: List[str]
    follow_up_questions_json: List[str]
    final_recommendation: Optional[str] = None
    updated_at: datetime

    class Config:
        from_attributes = True

# Home Verification Schemas
class HomeVerificationSubmit(BaseModel):
    checklist_json: Dict[str, bool]
    volunteer_notes: str
    recommendation: str  # Approve, Reject, Need Clarification

class HomeVerificationResponse(BaseModel):
    id: int
    adoption_id: int
    inspector_id: int
    checklist_json: Dict[str, Any]
    volunteer_notes: Optional[str] = None
    recommendation: Optional[str] = None
    status: str
    created_at: datetime
    approved_at: Optional[datetime] = None

    class Config:
        from_attributes = True

# Audit & Observability Log Schemas
class AuditLogResponse(BaseModel):
    id: int
    user_id: Optional[int] = None
    action: str
    target_table: Optional[str] = None
    target_id: Optional[int] = None
    timestamp: datetime
    details: Optional[str] = None

    class Config:
        from_attributes = True

class ObservabilityLogResponse(BaseModel):
    id: int
    agent_name: str
    input_data: Optional[str] = None
    output_data: Optional[str] = None
    latency_ms: Optional[int] = None
    tokens_used: int
    human_approved: bool
    timestamp: datetime

    class Config:
        from_attributes = True

class DashboardStats(BaseModel):
    animals_rescued: int
    pending_rescue: int
    medical_cases: int
    available_adoption: int
    adoption_requests: int
    pending_counseling: int
    pending_verification: int
    upcoming_vaccinations: int
    volunteer_workload: List[Dict[str, Any]]
    recent_audit_logs: List[AuditLogResponse]
