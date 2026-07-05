from sqlalchemy import Column, Integer, String, Float, Boolean, DateTime, Text, ForeignKey, JSON
from sqlalchemy.orm import relationship
from datetime import datetime
from backend.app.core.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    role = Column(String, default="Guest")  # Guest, Reporter, Volunteer, Medical Volunteer, Adoption Counselor, NGO Admin, Super Admin
    name = Column(String, nullable=False)
    phone = Column(String, nullable=True)
    availability = Column(Boolean, default=True)
    workload = Column(Integer, default=0)  # active assignments count
    created_at = Column(DateTime, default=datetime.utcnow)

    assignments = relationship("VolunteerAssignment", back_populates="volunteer")
    audit_logs = relationship("AuditLog", back_populates="user")

class Animal(Base):
    __tablename__ = "animals"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, index=True, nullable=True)
    type = Column(String, nullable=False)  # Dog, Cat, Bird, Other
    breed = Column(String, nullable=True)
    breed_confidence = Column(Float, nullable=True)
    age = Column(String, nullable=True)  # Puppy, Adult, Senior, etc.
    color = Column(String, nullable=True)
    weight = Column(String, nullable=True)
    health_estimate = Column(String, nullable=True)
    visible_injuries = Column(Text, nullable=True)
    emergency_level = Column(String, nullable=True)  # Critical, High, Medium, Low
    status = Column(String, default="reported")  # reported, rescued, rehabilitating, available, matched, adopted
    story = Column(Text, nullable=True)
    medical_history = Column(Text, nullable=True)
    vaccination_history = Column(Text, nullable=True)
    temperament = Column(String, nullable=True)
    compatibility_children = Column(String, default="Unknown")
    compatibility_cats = Column(String, default="Unknown")
    compatibility_dogs = Column(String, default="Unknown")
    apartment_suitability = Column(String, default="Unknown")
    special_needs = Column(Text, nullable=True)
    image_url = Column(String, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    adoptions = relationship("Adoption", back_populates="animal")
    medical_records = relationship("MedicalRecord", back_populates="animal")

class Report(Base):
    __tablename__ = "reports"

    id = Column(Integer, primary_key=True, index=True)
    reporter_name = Column(String, nullable=False)
    contact = Column(String, nullable=False)
    location_lat = Column(Float, nullable=False)
    location_lng = Column(Float, nullable=False)
    description = Column(Text, nullable=False)
    medical_condition = Column(Text, nullable=True)
    urgency = Column(String, nullable=True)  # Reporter specified urgency
    photo_url = Column(String, nullable=True)
    status = Column(String, default="pending")  # pending, assigned, rescued, cancelled
    
    # AI generated fields
    triage_priority = Column(String, nullable=True)  # Critical, High, Medium, Low
    triage_reason = Column(Text, nullable=True)
    intake_summary = Column(Text, nullable=True)
    intake_instructions = Column(Text, nullable=True)
    intake_confidence = Column(Float, nullable=True)
    duplicates = Column(Text, nullable=True)
    
    created_at = Column(DateTime, default=datetime.utcnow)

    assignments = relationship("VolunteerAssignment", back_populates="report")

class VolunteerAssignment(Base):
    __tablename__ = "volunteer_assignments"

    id = Column(Integer, primary_key=True, index=True)
    report_id = Column(Integer, ForeignKey("reports.id"), nullable=False)
    volunteer_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    status = Column(String, default="assigned")  # assigned, in_transit, complete, failed
    explanation = Column(Text, nullable=True)
    assigned_at = Column(DateTime, default=datetime.utcnow)
    resolved_at = Column(DateTime, nullable=True)

    report = relationship("Report", back_populates="assignments")
    volunteer = relationship("User", back_populates="assignments")

class Adoption(Base):
    __tablename__ = "adoptions"

    id = Column(Integer, primary_key=True, index=True)
    adopter_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    animal_id = Column(Integer, ForeignKey("animals.id"), nullable=False)
    status = Column(String, default="applied")  # applied, interview_ongoing, verification_pending, counselor_review, approved, rejected, follow_up
    compatibility_score = Column(Integer, nullable=True)
    matching_rationale = Column(Text, nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    animal = relationship("Animal", back_populates="adoptions")
    adopter = relationship("User", foreign_keys=[adopter_id])
    counseling_sessions = relationship("CounselingSession", back_populates="adoption")
    home_verifications = relationship("HomeVerification", back_populates="adoption")
    follow_ups = relationship("FollowUp", back_populates="adoption")

class CounselingSession(Base):
    __tablename__ = "counseling_sessions"

    id = Column(Integer, primary_key=True, index=True)
    adoption_id = Column(Integer, ForeignKey("adoptions.id"), nullable=False)
    messages_json = Column(JSON, default=list)  # list of chat messages
    suitability_score = Column(Integer, nullable=True)
    risk_score = Column(Integer, nullable=True)
    strengths_json = Column(JSON, default=list)
    weaknesses_json = Column(JSON, default=list)
    follow_up_questions_json = Column(JSON, default=list)
    final_recommendation = Column(Text, nullable=True)
    updated_at = Column(DateTime, default=datetime.utcnow, onupdate=datetime.utcnow)

    adoption = relationship("Adoption", back_populates="counseling_sessions")

class HomeVerification(Base):
    __tablename__ = "home_verifications"

    id = Column(Integer, primary_key=True, index=True)
    adoption_id = Column(Integer, ForeignKey("adoptions.id"), nullable=False)
    inspector_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    checklist_json = Column(JSON, default=dict)
    volunteer_notes = Column(Text, nullable=True)
    recommendation = Column(String, nullable=True)  # Approve, Reject, Need Clarification
    status = Column(String, default="pending")  # pending, completed
    created_at = Column(DateTime, default=datetime.utcnow)
    approved_at = Column(DateTime, nullable=True)

    adoption = relationship("Adoption", back_populates="home_verifications")
    inspector = relationship("User", foreign_keys=[inspector_id])

class FollowUp(Base):
    __tablename__ = "follow_ups"

    id = Column(Integer, primary_key=True, index=True)
    adoption_id = Column(Integer, ForeignKey("adoptions.id"), nullable=False)
    scheduled_date = Column(DateTime, nullable=False)
    type = Column(String, nullable=False)  # 3d, 1w, 1m, 3m, 6m
    reminders_sent = Column(Boolean, default=False)
    survey_questions_json = Column(JSON, default=list)
    survey_responses_json = Column(JSON, default=dict)
    risk_detected = Column(Boolean, default=False)
    risk_summary = Column(Text, nullable=True)
    status = Column(String, default="pending")  # pending, completed, overdue

    adoption = relationship("Adoption", back_populates="follow_ups")

class MedicalRecord(Base):
    __tablename__ = "medical_records"

    id = Column(Integer, primary_key=True, index=True)
    animal_id = Column(Integer, ForeignKey("animals.id"), nullable=False)
    date = Column(DateTime, default=datetime.utcnow)
    treatment_type = Column(String, nullable=False)  # Vaccination, Deworming, Medication, Sterilization, Checkup
    description = Column(Text, nullable=False)
    follow_up_date = Column(DateTime, nullable=True)
    veterinarian_id = Column(Integer, ForeignKey("users.id"), nullable=True)

    animal = relationship("Animal", back_populates="medical_records")
    veterinarian = relationship("User", foreign_keys=[veterinarian_id])

class AuditLog(Base):
    __tablename__ = "audit_logs"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    action = Column(String, nullable=False)
    target_table = Column(String, nullable=True)
    target_id = Column(Integer, nullable=True)
    timestamp = Column(DateTime, default=datetime.utcnow)
    details = Column(Text, nullable=True)

    user = relationship("User", back_populates="audit_logs")

class ObservabilityLog(Base):
    __tablename__ = "observability_logs"

    id = Column(Integer, primary_key=True, index=True)
    agent_name = Column(String, nullable=False)
    input_data = Column(Text, nullable=True)
    output_data = Column(Text, nullable=True)
    latency_ms = Column(Integer, nullable=True)
    tokens_used = Column(Integer, default=0)
    human_approved = Column(Boolean, default=False)
    timestamp = Column(DateTime, default=datetime.utcnow)
