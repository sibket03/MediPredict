import datetime
from sqlalchemy import Column, Integer, String, Float, DateTime, ForeignKey, JSON, Boolean
from sqlalchemy.orm import relationship
from backend.database import Base

class PredictionHistory(Base):
    __tablename__ = "prediction_histories"

    id = Column(Integer, primary_key=True, index=True)
    user_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    
    # prediction_type: diabetes, breast_cancer, lung_cancer, oral_cancer, skin_cancer, cervical_cancer
    prediction_type = Column(String, index=True, nullable=False)
    
    input_data = Column(JSON, nullable=False)
    prediction_result = Column(String, nullable=False) # e.g. "Positive / High Risk" or "Negative / Low Risk"
    risk_percentage = Column(Float, nullable=False) # 0 to 100
    confidence_score = Column(Float, nullable=False) # 0 to 100
    risk_level = Column(String, nullable=False) # Low, Moderate, High, Critical
    
    shap_values = Column(JSON, nullable=True) # Feature importance breakdown
    recommendations = Column(JSON, nullable=True) # List of suggestions
    causes = Column(JSON, nullable=True)
    
    doctor_notes = Column(String, nullable=True)
    doctor_id = Column(Integer, ForeignKey("users.id"), nullable=True)
    approved_by_doctor = Column(Boolean, default=False)
    
    created_at = Column(DateTime, default=datetime.datetime.utcnow)

    user = relationship("User", back_populates="predictions", foreign_keys=[user_id])
