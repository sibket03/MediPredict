import os
from typing import Optional
from fastapi import APIRouter, Depends, HTTPException, Query, Request, status
from fastapi.responses import FileResponse
from sqlalchemy.orm import Session
from jose import JWTError, jwt

from backend.config import settings
from backend.database import get_db
from backend.models.user import User
from backend.models.prediction import PredictionHistory
from backend.services.pdf_generator import generate_patient_pdf_report

router = APIRouter(prefix="/pdf", tags=["PDF Reports"])

@router.get("/generate/{prediction_id}")
def generate_and_download_pdf(
    prediction_id: int,
    token: Optional[str] = Query(None),
    request: Request = None,
    db: Session = Depends(get_db)
):
    # Support token from query param or Authorization header
    auth_header = request.headers.get("Authorization") if request else None
    jwt_token = token
    if not jwt_token and auth_header and auth_header.startswith("Bearer "):
        jwt_token = auth_header.split(" ")[1]
        
    if not jwt_token:
        raise HTTPException(
            status_code=status.HTTP_401_UNAUTHORIZED,
            detail="Authentication token missing",
            headers={"WWW-Authenticate": "Bearer"},
        )
        
    try:
        payload = jwt.decode(jwt_token, settings.SECRET_KEY, algorithms=[settings.ALGORITHM])
        email: str = payload.get("sub")
        if not email:
            raise HTTPException(status_code=401, detail="Invalid authentication token")
    except JWTError:
        raise HTTPException(status_code=401, detail="Could not validate authentication token")
        
    current_user = db.query(User).filter(User.email == email).first()
    if not current_user:
        raise HTTPException(status_code=404, detail="User not found")
        
    prediction = db.query(PredictionHistory).filter(
        PredictionHistory.id == prediction_id
    ).first()
    
    if not prediction:
        raise HTTPException(status_code=404, detail="Prediction record not found")
        
    # Check permissions (Patient owner, Doctor, or Admin)
    if current_user.role == "patient" and prediction.user_id != current_user.id:
        raise HTTPException(status_code=403, detail="Not authorized to download this report")
        
    pred_dict = {
        "prediction_type": prediction.prediction_type,
        "prediction_result": prediction.prediction_result,
        "risk_percentage": prediction.risk_percentage,
        "confidence_score": prediction.confidence_score,
        "risk_level": prediction.risk_level,
        "feature_importance": prediction.shap_values or [],
        "recommendations": prediction.recommendations or []
    }
    
    patient = db.query(User).filter(User.id == prediction.user_id).first()
    p_name = patient.full_name if patient else current_user.full_name
    p_email = patient.email if patient else current_user.email
    p_age = (patient.age if patient and patient.age else current_user.age) or (prediction.input_data.get("age") if (prediction.input_data and isinstance(prediction.input_data, dict)) else 35)
    
    p_gender = "Unspecified"
    if prediction.input_data and isinstance(prediction.input_data, dict) and "gender" in prediction.input_data:
        p_gender = prediction.input_data["gender"]
    elif patient and patient.gender:
        p_gender = patient.gender
    elif current_user.gender:
        p_gender = current_user.gender

    filepath = generate_patient_pdf_report(
        prediction_data=pred_dict,
        patient_name=p_name,
        patient_email=p_email,
        age=p_age,
        gender=p_gender,
        doctor_notes=prediction.doctor_notes
    )
    
    filename = os.path.basename(filepath)
    return FileResponse(
        path=filepath,
        filename=filename,
        media_type="application/pdf"
    )

