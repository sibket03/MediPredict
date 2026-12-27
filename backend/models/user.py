import datetime
from sqlalchemy import Column, Integer, String, Boolean, DateTime, Float
from sqlalchemy.orm import relationship
from backend.database import Base

class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    full_name = Column(String, nullable=False)
    role = Column(String, default="patient") # patient, doctor, admin
    is_active = Column(Boolean, default=True)
    is_verified = Column(Boolean, default=True)
    
    # Demographic / Medical details
    phone = Column(String, nullable=True)
    age = Column(Integer, nullable=True)
    gender = Column(String, nullable=True) # Male, Female, Other
    height_cm = Column(Float, nullable=True)
    weight_kg = Column(Float, nullable=True)
    profile_picture = Column(String, nullable=True)
    
    # Doctor specific details
    specialization = Column(String, nullable=True)
    license_number = Column(String, nullable=True)
    hospital_affiliation = Column(String, nullable=True)

    created_at = Column(DateTime, default=datetime.datetime.utcnow)
    updated_at = Column(DateTime, default=datetime.datetime.utcnow, onupdate=datetime.datetime.utcnow)

    predictions = relationship("PredictionHistory", back_populates="user", cascade="all, delete-orphan", foreign_keys="[PredictionHistory.user_id]")
    water_logs = relationship("WaterLog", back_populates="user", cascade="all, delete-orphan")
    health_scores = relationship("HealthScoreLog", back_populates="user", cascade="all, delete-orphan")
