from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from backend.database import get_db
from backend.models.user import User
from backend.models.prediction import PredictionHistory
from backend.schemas.prediction import PredictionResponse, AddDoctorNoteRequest
from backend.schemas.user import UserResponse
from backend.api.deps import require_role, get_current_user

router = APIRouter(prefix="/doctor", tags=["Doctor Portal"])

@router.get("/patients", response_model=List[UserResponse])
def get_patient_list(
    search: Optional[str] = Query(None),
    current_doctor: User = Depends(require_role(["doctor", "admin"])),
    db: Session = Depends(get_db)
):
    query = db.query(User).filter(User.role == "patient")
    if search:
        query = query.filter(
            (User.full_name.ilike(f"%{search}%")) |
            (User.email.ilike(f"%{search}%"))
        )
    return query.all()

@router.get("/patient-reports/{patient_id}", response_model=List[PredictionResponse])
def get_patient_reports(
    patient_id: int,
    current_doctor: User = Depends(require_role(["doctor", "admin"])),
    db: Session = Depends(get_db)
):
    patient = db.query(User).filter(User.id == patient_id, User.role == "patient").first()
    if not patient:
        raise HTTPException(status_code=404, detail="Patient not found")
        
    histories = db.query(PredictionHistory).filter(
        PredictionHistory.user_id == patient_id
    ).order_by(PredictionHistory.created_at.desc()).all()
    
    results = []
    for h in histories:
        results.append({
            "id": h.id,
            "prediction_type": h.prediction_type,
            "prediction_result": h.prediction_result,
            "risk_percentage": h.risk_percentage,
            "confidence_score": h.confidence_score,
            "risk_level": h.risk_level,
            "feature_importance": h.shap_values or [],
            "recommendations": h.recommendations or [],
            "causes": h.causes or [],
            "doctor_notes": h.doctor_notes,
            "created_at": h.created_at
        })
    return results

@router.post("/add-note")
def add_doctor_note(
    req: AddDoctorNoteRequest,
    current_doctor: User = Depends(require_role(["doctor", "admin"])),
    db: Session = Depends(get_db)
):
    history = db.query(PredictionHistory).filter(PredictionHistory.id == req.prediction_id).first()
    if not history:
        raise HTTPException(status_code=404, detail="Prediction record not found")
        
    history.doctor_notes = req.doctor_notes
    history.doctor_id = current_doctor.id
    history.approved_by_doctor = req.approve_recommendations
    
    db.commit()
    db.refresh(history)
    
    return {
        "message": "Doctor note attached and clinical approval updated successfully",
        "prediction_id": history.id,
        "doctor_notes": history.doctor_notes,
        "approved_by_doctor": history.approved_by_doctor
    }

@router.delete("/patient-reports/{report_id}")
def delete_patient_report(
    report_id: int,
    current_doctor: User = Depends(require_role(["doctor", "admin"])),
    db: Session = Depends(get_db)
):
    report = db.query(PredictionHistory).filter(PredictionHistory.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Patient report not found")
        
    db.delete(report)
    db.commit()
    return {"message": f"Patient report #{report_id} deleted successfully"}
