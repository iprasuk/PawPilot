from sqlalchemy.orm import Session
from datetime import datetime, timedelta
from backend.app.core.database import SessionLocal, Base, engine
from backend.app.models import User, Animal, Report, VolunteerAssignment, Adoption, CounselingSession, AuditLog, ObservabilityLog, MedicalRecord
from backend.app.core.security import get_password_hash

def seed_db():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)
    
    db = SessionLocal()
    try:
        print("Seeding localized Indian database...")
        
        # 1. Create Users
        hashed_pw = get_password_hash("password")
        
        admin = User(
            email="admin@pawpilot.org",
            hashed_password=hashed_pw,
            role="NGO Admin",
            name="Amit Sharma (NGO Director)",
            phone="+91 98765 43210",
            availability=True,
            workload=0
        )
        db.add(admin)
        
        counselor = User(
            email="counselor@pawpilot.org",
            hashed_password=hashed_pw,
            role="Adoption Counselor",
            name="Priya Nair",
            phone="+91 91234 56789",
            availability=True,
            workload=0
        )
        db.add(counselor)

        vet = User(
            email="med@pawpilot.org",
            hashed_password=hashed_pw,
            role="Medical Volunteer",
            name="Dr. Rohan Gupta (DVM)",
            phone="+91 98123 45678",
            availability=True,
            workload=0
        )
        db.add(vet)

        vol1 = User(
            email="sunita@pawpilot.org",
            hashed_password=hashed_pw,
            role="Volunteer",
            name="Sunita Rao",
            phone="+91 98234 56789",
            availability=True,
            workload=1
        )
        db.add(vol1)

        vol2 = User(
            email="vikram@pawpilot.org",
            hashed_password=hashed_pw,
            role="Volunteer",
            name="Vikram Malhotra",
            phone="+91 98345 67890",
            availability=True,
            workload=0
        )
        db.add(vol2)

        adopter = User(
            email="adopter@gmail.com",
            hashed_password=hashed_pw,
            role="Guest",
            name="Rajesh Kumar",
            phone="+91 98456 78901",
            availability=True,
            workload=0
        )
        db.add(adopter)

        # Prasuk Goyal - NGO Admin account
        prasuk_admin = User(
            email="prasuk@pawpilot.org",
            hashed_password=hashed_pw,
            role="NGO Admin",
            name="Prasuk Goyal (NGO Admin)",
            phone="+91 99999 88888",
            availability=True,
            workload=0
        )
        db.add(prasuk_admin)

        # Prasuk Goyal - Guest Adopter account (Bhopal, India)
        prasuk_guest = User(
            email="prasuk.adopter@gmail.com",
            hashed_password=hashed_pw,
            role="Guest",
            name="Prasuk Goyal",
            phone="+91 99999 77777",
            availability=True,
            workload=0
        )
        db.add(prasuk_guest)
        
        db.commit()
        print("Users seeded.")

        # 2. Create Indian Local Breed Animals
        animals = [
            Animal(
                name="Sheru",
                type="Dog",
                breed="Indian Pariah / Indie Mix",
                breed_confidence=0.96,
                age="Adult (2 years)",
                color="Fawn / Tan",
                weight="22 kg",
                health_estimate="Healthy, dewormed, fully tropical adapted",
                visible_injuries="None",
                emergency_level="Low",
                status="available",
                story="Sheru was rescued from the busy outer ring road near Silk Board junction in Bangalore. He is active, friendly, highly alert, and loves Indian bread (rotis) and kibble.",
                temperament="Friendly, alert, highly guard-capable",
                compatibility_children="Yes",
                compatibility_cats="No",
                compatibility_dogs="Yes",
                apartment_suitability="Yes",
                special_needs="Needs standard daily walks and exercise",
                image_url="https://images.unsplash.com/photo-1552053831-71594a27632d?q=80&w=300"
            ),
            Animal(
                name="Chinnu",
                type="Cat",
                breed="Desi Shorthair",
                breed_confidence=0.98,
                age="Kitten (6 months)",
                color="Grey Tabby",
                weight="2.8 kg",
                health_estimate="Good, recovering from tail graze",
                visible_injuries="Minor scrapes",
                emergency_level="Medium",
                status="available",
                story="Found shivering near MG Road metro station behind a local tea stall. Chinnu is extremely playful, loves milk formula, and curls up next to computers.",
                temperament="Affectionate, quiet, playful",
                compatibility_children="Yes",
                compatibility_cats="Yes",
                compatibility_dogs="Yes",
                apartment_suitability="Yes",
                special_needs="None",
                image_url="https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?q=80&w=300"
            ),
            Animal(
                name="Moti",
                type="Dog",
                breed="Indie Shepherd Mix",
                breed_confidence=0.91,
                age="Adult (4 years)",
                color="Black and Fawn",
                weight="28 kg",
                health_estimate="Recovering from fracture surgery",
                visible_injuries="Healing surgical incision (left hip)",
                emergency_level="High",
                status="rehabilitating",
                story="Moti was found stranded near Whitefield railway crossing with a hind leg injury. Following a successful bone pinning surgery, he is recovering rapidly.",
                temperament="Loyal, protective, calm",
                compatibility_children="No",
                compatibility_cats="No",
                compatibility_dogs="No",
                apartment_suitability="No",
                special_needs="Requires joint supplements and weekly physiotherapy checkups",
                image_url="https://images.unsplash.com/photo-1589941013453-ec89f33b5e95?q=80&w=300"
            ),
            Animal(
                name="Mani",
                type="Cat",
                breed="Indian Billi / Shorthair",
                breed_confidence=0.90,
                age="Senior (9 years)",
                color="White with Black patches",
                weight="4.1 kg",
                health_estimate="Deaf, stable geriatric arthritis",
                visible_injuries="None",
                emergency_level="Low",
                status="available",
                story="Owner relocated out of the country. Mani is a quiet, home-loving cat seeking a peaceful spot to sleep.",
                temperament="Sleep-loving, calm, independent",
                compatibility_children="No",
                compatibility_cats="Yes",
                compatibility_dogs="No",
                apartment_suitability="Yes",
                special_needs="Deaf-friendly handling, soft food diet",
                image_url="https://images.unsplash.com/photo-1513360309081-36f5e878fc9e?q=80&w=300"
            )
        ]
        db.add_all(animals)
        db.commit()
        print("Animals seeded.")

        # 3. Create Reports near Bangalore Locations
        report1 = Report(
            reporter_name="Kavitha Iyer",
            contact="+91 98450 12345",
            location_lat=12.9782,
            location_lng=77.5908,
            description="Found a stray indie puppy shivering under the metro bridge near Indiranagar. Looks hungry, slightly injured and has minor paw scratches.",
            medical_condition="Slight dehydration, shivering paws",
            urgency="Medium",
            photo_url="https://images.unsplash.com/photo-1543466835-00a7907e9de1?q=80&w=300",
            status="assigned",
            triage_priority="Medium",
            triage_reason="Puppy is safe under metro bridge but cold and hungry. No active life-threatening bleeding observed.",
            intake_summary="Stray indie puppy under Indiranagar metro station requiring food and transport.",
            intake_instructions="Approach slowly with food. Secure inside a carrier and transport to NGO clinic.",
            intake_confidence=0.94,
            duplicates="None detected."
        )
        db.add(report1)
        db.commit()
        
        # Volunteer assignment
        assignment = VolunteerAssignment(
            report_id=report1.id,
            volunteer_id=vol1.id,
            status="assigned",
            explanation="Assigned Sunita Rao based on proximity (1.2 km away) and current open case workload."
        )
        db.add(assignment)
        db.commit()
        print("Reports and volunteer assignments seeded.")

        # 4. Create Adoption & Counseling
        adoption = Adoption(
            adopter_id=adopter.id,
            animal_id=animals[0].id, # Sheru (Indie Mix)
            status="interview_ongoing",
            compatibility_score=85,
            matching_rationale="Adopter Rajesh Kumar wants an indie dog, has a gated house in Bangalore, and WFH schedule. Fits Sheru's active profile."
        )
        db.add(adoption)
        db.commit()
        
        messages = [
            {"sender": "ai", "text": "Namaste Rajesh! I am your AI Adoption Counselor. I'm excited to guide you through the process of adopting Sheru. To help us align, could you tell me about your household, family size, and if you have other pets?", "timestamp": (datetime.utcnow() - timedelta(hours=2)).isoformat()},
            {"sender": "user", "text": "Hi, I live in a house with a fenced backyard in Indiranagar. No kids, just me and my roommate. We don't have other pets right now, but I grew up with indies.", "timestamp": (datetime.utcnow() - timedelta(hours=1.8)).isoformat()},
            {"sender": "ai", "text": "That's fantastic! Having experience with active Indies is a huge plus. Sheru is very playful and vigilant. How many hours a day would Sheru be left alone?", "timestamp": (datetime.utcnow() - timedelta(hours=1.5)).isoformat()},
            {"sender": "user", "text": "I work from home 3 days a week, and my roommate works evenings. So he would only be alone for about 3-4 hours on the other days.", "timestamp": (datetime.utcnow() - timedelta(minutes=10)).isoformat()}
        ]
        
        counseling = CounselingSession(
            adoption_id=adoption.id,
            messages_json=messages,
            suitability_score=85,
            risk_score=15,
            strengths_json=["Fenced yard", "Indie experience", "Work-from-home schedule"],
            weaknesses_json=["Roommate verification needed"],
            follow_up_questions_json=["Is your roommate fully onboard with adoption?", "What is your plan for vet checks?"],
            final_recommendation="Adopter shows high level of readiness. Gated house fits Sheru's needs. Proposing home inspection."
        )
        db.add(counseling)
        db.commit()
        print("Adoption and counseling seeded.")

        # 5. Create Medical Records
        med_records = [
            MedicalRecord(
                animal_id=animals[0].id,
                date=datetime.utcnow() - timedelta(days=10),
                treatment_type="Vaccination",
                description="DHPP Vaccine booster administered by Dr. Rohan Gupta",
                follow_up_date=datetime.utcnow() + timedelta(days=350)
            ),
            MedicalRecord(
                animal_id=animals[0].id,
                date=datetime.utcnow() - timedelta(days=10),
                treatment_type="Deworming",
                description="Deworming tablet administered",
                follow_up_date=datetime.utcnow() + timedelta(days=80)
            ),
            MedicalRecord(
                animal_id=animals[2].id,
                date=datetime.utcnow() - timedelta(days=3),
                treatment_type="Medication",
                description="Post-surgery hip dressing and painkiller injections",
                follow_up_date=datetime.utcnow() + timedelta(days=4)
            )
        ]
        db.add_all(med_records)
        db.commit()
        print("Medical records seeded.")

        # 6. Seed Logs
        db.add(AuditLog(action="SYSTEM_INIT", details="Seed script executed. Local Indian database initialized."))
        db.add(ObservabilityLog(agent_name="Triage Agent", input_data="{}", output_data="{}", latency_ms=120, tokens_used=180, human_approved=True))
        db.add(ObservabilityLog(agent_name="Matching Agent", input_data="{}", output_data="{}", latency_ms=90, tokens_used=110, human_approved=False))
        db.commit()
        print("Logs seeded.")
        
        print("Database localized seeding completed successfully!")
    except Exception as e:
        print(f"Error seeding database: {e}")
        db.rollback()
    finally:
        db.close()

if __name__ == "__main__":
    seed_db()
