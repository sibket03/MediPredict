from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from typing import List, Optional

from backend.database import get_db
from backend.models.user import User
from backend.models.prediction import PredictionHistory
from backend.schemas.prediction import PredictionResponse
from backend.api.deps import get_current_user

router = APIRouter(prefix="/history", tags=["Prediction History"])

@router.get("", response_model=List[PredictionResponse])
def get_prediction_history(
    prediction_type: Optional[str] = Query(None, description="Filter by disease type"),
    search: Optional[str] = Query(None, description="Search term"),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    query = db.query(PredictionHistory).filter(PredictionHistory.user_id == current_user.id)
    
    if prediction_type:
        query = query.filter(PredictionHistory.prediction_type == prediction_type)
        
    if search:
        query = query.filter(
            (PredictionHistory.prediction_result.ilike(f"%{search}%")) |
            (PredictionHistory.prediction_type.ilike(f"%{search}%")) |
            (PredictionHistory.risk_level.ilike(f"%{search}%"))
        )
        
    histories = query.order_by(PredictionHistory.created_at.desc()).all()
    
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

@router.get("/{history_id}", response_model=PredictionResponse)
def get_prediction_detail(
    history_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    history = db.query(PredictionHistory).filter(
        PredictionHistory.id == history_id,
        PredictionHistory.user_id == current_user.id
    ).first()
    
    if not history:
        raise HTTPException(status_code=404, detail="Prediction record not found")
        
    return {
        "id": history.id,
        "prediction_type": history.prediction_type,
        "prediction_result": history.prediction_result,
        "risk_percentage": history.risk_percentage,
        "confidence_score": history.confidence_score,
        "risk_level": history.risk_level,
        "feature_importance": history.shap_values or [],
        "recommendations": history.recommendations or [],
        "causes": history.causes or [],
        "doctor_notes": history.doctor_notes,
        "created_at": history.created_at
    }

@router.delete("/{history_id}")
def delete_prediction_history(
    history_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    if current_user.role in ["admin", "doctor"]:
        history = db.query(PredictionHistory).filter(PredictionHistory.id == history_id).first()
    else:
        history = db.query(PredictionHistory).filter(
            PredictionHistory.id == history_id,
            PredictionHistory.user_id == current_user.id
        ).first()
    
    if not history:
        raise HTTPException(status_code=404, detail="Prediction record not found")
        
    db.delete(history)
    db.commit()
    return {"message": "Prediction record deleted successfully"}
