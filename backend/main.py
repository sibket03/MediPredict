import os
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.orm import Session

from backend.config import settings
from backend.database import engine, Base, SessionLocal
from backend.models import User, PredictionHistory
from backend.api import deps

# Import all API routers
from backend.api.auth import router as auth_router
from backend.api.users import router as users_router
from backend.api.diabetes import router as diabetes_router
from backend.api.cancer import router as cancer_router
from backend.api.bmi import router as bmi_router
from backend.api.diet import router as diet_router
from backend.api.water import router as water_router
from backend.api.history import router as history_router
from backend.api.pdf import router as pdf_router
from backend.api.chatbot import router as chatbot_router
from backend.api.doctor import router as doctor_router
from backend.api.admin import router as admin_router
from backend.api.messages import router as messages_router

app = FastAPI(
    title=settings.PROJECT_NAME,
    version=settings.VERSION,
    description="Production-Quality Intelligent Multi-Disease Prediction & Healthcare System",
    docs_url="/docs",
    redoc_url="/redoc"
)

# Configure CORS for Frontend integration
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"], # In production specify frontend URL domain
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Serve uploaded static profile images & generated PDF reports
app.mount("/uploads", StaticFiles(directory=settings.UPLOAD_DIR), name="uploads")

# Include API V1 Routers
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(users_router, prefix=settings.API_V1_STR)
app.include_router(diabetes_router, prefix=settings.API_V1_STR)
app.include_router(cancer_router, prefix=settings.API_V1_STR)
app.include_router(bmi_router, prefix=settings.API_V1_STR)
app.include_router(diet_router, prefix=settings.API_V1_STR)
app.include_router(water_router, prefix=settings.API_V1_STR)
app.include_router(history_router, prefix=settings.API_V1_STR)
app.include_router(pdf_router, prefix=settings.API_V1_STR)
app.include_router(chatbot_router, prefix=settings.API_V1_STR)
app.include_router(doctor_router, prefix=settings.API_V1_STR)
app.include_router(admin_router, prefix=settings.API_V1_STR)
app.include_router(messages_router, prefix=settings.API_V1_STR)

@app.on_event("startup")
def startup_db_and_seed():
    # Initialize DB tables
    Base.metadata.create_all(bind=engine)
    
    db: Session = SessionLocal()
    try:
        # Seed default Admin
        admin = db.query(User).filter(User.email == "admin@medipredict.com").first()
        if not admin:
            admin = User(
                email="admin@medipredict.com",
                hashed_password=deps.get_password_hash("Admin123!"),
                full_name="System Admin",
                role="admin",
                is_active=True,
                is_verified=True
            )
            db.add(admin)
            
        # Seed default Doctor
        doctor = db.query(User).filter(User.email == "doctor@medipredict.com").first()
        if not doctor:
            doctor = User(
                email="doctor@medipredict.com",
                hashed_password=deps.get_password_hash("Doctor123!"),
                full_name="Dr. Sarah Jenkins, M.D.",
                role="doctor",
                specialization="Oncology & Endocrinology",
                license_number="MD-99482-US",
                hospital_affiliation="Apollo Super Specialty Hospital",
                is_active=True,
                is_verified=True
            )
            db.add(doctor)
            
        # Seed default Demo Patient
        patient = db.query(User).filter(User.email == "patient@medipredict.com").first()
        if not patient:
            patient = User(
                email="patient@medipredict.com",
                hashed_password=deps.get_password_hash("Patient123!"),
                full_name="John Doe",
                role="patient",
                age=42,
                gender="Male",
                height_cm=175.0,
                weight_kg=82.0,
                phone="+1 (555) 234-5678",
                is_active=True,
                is_verified=True
            )
            db.add(patient)
            
        db.commit()
    finally:
        db.close()

@app.get("/")
def root():
    return {
        "app": settings.PROJECT_NAME,
        "version": settings.VERSION,
        "status": "Online & Operational",
        "docs": "/docs"
    }

@app.get("/health")
def health_check():
    return {"status": "healthy"}
