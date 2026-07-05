from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from typing import List, Dict, Any
from backend.app.core.database import get_db
from backend.app.models import Animal, AuditLog
from backend.app.schemas import AnimalCreate, AnimalResponse
from backend.app.routers.deps import get_current_user
from backend.app.agents.engine import AIAgents

router = APIRouter()

@router.post("/", response_model=AnimalResponse, status_code=status.HTTP_201_CREATED)
def create_animal(animal_in: AnimalCreate, db: Session = Depends(get_db)):
    animal = Animal(**animal_in.dict())
    db.add(animal)
    db.commit()
    db.refresh(animal)
    
    # Audit log
    audit = AuditLog(
        action="CREATE_ANIMAL",
        target_table="animals",
        target_id=animal.id,
        details=f"Animal {animal.name or 'Unnamed'} registered as {animal.status}."
    )
    db.add(audit)
    db.commit()
    return animal

@router.get("/", response_model=List[AnimalResponse])
def list_animals(db: Session = Depends(get_db)):
    return db.query(Animal).all()

@router.get("/{animal_id}", response_model=AnimalResponse)
def get_animal(animal_id: int, db: Session = Depends(get_db)):
    animal = db.query(Animal).filter(Animal.id == animal_id).first()
    if not animal:
        raise HTTPException(status_code=404, detail="Animal profile not found")
    return animal

@router.post("/match", response_model=List[Dict[str, Any]])
def match_animals(adopter_profile: Dict[str, Any], db: Session = Depends(get_db)):
    # Fetch animals available for adoption
    animals = db.query(Animal).filter(Animal.status == "available").all()
    if not animals:
        # Fallback to any animals if none marked specifically "available"
        animals = db.query(Animal).all()
    matches = AIAgents.run_matching_agent(db, adopter_profile, animals)
    return matches
