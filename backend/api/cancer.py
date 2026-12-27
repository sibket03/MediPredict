from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from backend.database import get_db
from backend.models.user import User
from backend.models.prediction import PredictionHistory
from backend.schemas.prediction import (
    BreastCancerInput,
    LungCancerInput,
    OralCancerInput,
    SkinCancerInput,
    CervicalCancerInput,
    PredictionResponse
)
from backend.services.ml_engine import predict_disease
from backend.api.deps import get_current_user

router = APIRouter(prefix="/predict/cancer", tags=["Cancer Predictions"])

def _process_cancer_prediction(model_name: str, input_dict: dict, user: User, db: Session):
    result = predict_disease(model_name, input_dict)
    
    history = PredictionHistory(
        user_id=user.id,
        prediction_type=model_name,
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

@router.post("/breast", response_model=PredictionResponse)
def predict_breast_cancer(
    data: BreastCancerInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return _process_cancer_prediction("breast_cancer", data.model_dump(), current_user, db)

@router.post("/lung", response_model=PredictionResponse)
def predict_lung_cancer(
    data: LungCancerInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return _process_cancer_prediction("lung_cancer", data.model_dump(), current_user, db)

@router.post("/oral", response_model=PredictionResponse)
def predict_oral_cancer(
    data: OralCancerInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return _process_cancer_prediction("oral_cancer", data.model_dump(), current_user, db)

@router.post("/skin", response_model=PredictionResponse)
def predict_skin_cancer(
    data: SkinCancerInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return _process_cancer_prediction("skin_cancer", data.model_dump(), current_user, db)

@router.post("/cervical", response_model=PredictionResponse)
def predict_cervical_cancer(
    data: CervicalCancerInput,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    return _process_cancer_prediction("cervical_cancer", data.model_dump(), current_user, db)
