from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models.user import User
from backend.models.prediction import PredictionHistory
from backend.schemas.prediction import DiabetesInput, PredictionResponse
from backend.services.ml_engine import predict_disease
from backend.api.deps import get_current_user

router = APIRouter(prefix="/predict", tags=["Predictions"])

@router.post("/diabetes", response_model=PredictionResponse)
def predict_diabetes(
    data: DiabetesInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    input_dict = data.model_dump()
    
    # Biologically males do not get pregnant; enforce pregnancies = 0 for male assessments
    patient_gender = input_dict.get("gender") or current_user.gender or "Female"
    input_dict["gender"] = patient_gender
    if str(patient_gender).lower() == "male":
        input_dict["pregnancies"] = 0
        
    result = predict_disease("diabetes", input_dict)
    
    # Save prediction history to database
    history = PredictionHistory(
        user_id=current_user.id,
        prediction_type="diabetes",
        input_data=input_dict,
        prediction_result=result["prediction_result"],
        risk_percentage=result["risk_percentage"],
        confidence_score=result["confidence_score"],
        risk_level=result["risk_level"],
        shap_values=result["feature_importance"],
        recommendations=result["recommendations"],
        causes=result["causes"]
    )
    db.add(history)
    db.commit()
    db.refresh(history)
    
    result["id"] = history.id
    result["created_at"] = history.created_at
    return result
