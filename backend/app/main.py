from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from backend.app.core.config import settings
from backend.app.core.database import Base, engine
from backend.app.routers import auth, reports, animals, adoptions, analytics

# Create database tables (runs migration on startup for SQLite)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.PROJECT_NAME,
    description="PawPilot AI-powered Animal Rescue Operating System backend",
    version="1.0.0"
)

# Set up CORS middleware for secure communications with frontend React
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # For dev environment, open for ease of setup
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Attach API endpoints
app.include_router(auth.router, prefix=f"{settings.API_V1_STR}/auth", tags=["Authentication"])
app.include_router(reports.router, prefix=f"{settings.API_V1_STR}/reports", tags=["Animal Reporting"])
app.include_router(animals.router, prefix=f"{settings.API_V1_STR}/animals", tags=["Animals Registry"])
app.include_router(adoptions.router, prefix=f"{settings.API_V1_STR}/adoptions", tags=["Adoption Workflow"])
app.include_router(analytics.router, prefix=f"{settings.API_V1_STR}/analytics", tags=["NGO Analytics & Logs"])

@app.get("/")
def read_root():
    return {
        "status": "online",
        "message": "Welcome to the PawPilot Multi-Agent Rescue OS Backend",
        "version": "1.0.0"
    }
