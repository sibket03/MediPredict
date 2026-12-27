from collections import OrderedDict
from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, Query
from sqlalchemy.orm import Session
from sqlalchemy import func
from typing import List, Optional

from backend.database import get_db
from backend.models.user import User
from backend.models.prediction import PredictionHistory
from backend.models.message import Message
from backend.schemas.user import UserResponse
from backend.api.deps import require_role

router = APIRouter(prefix="/admin", tags=["Admin Portal"])

@router.get("/stats")
def get_system_analytics(
    current_admin: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    total_users = db.query(User).count()
    total_patients = db.query(User).filter(User.role == "patient").count()
    total_doctors = db.query(User).filter(User.role == "doctor").count()
    pending_doctors = db.query(User).filter(User.role == "doctor", User.is_verified == False).count()
    total_predictions = db.query(PredictionHistory).count()
    
    # 1. Disease Distribution (Pie Chart)
    disease_counts = (
        db.query(PredictionHistory.prediction_type, func.count(PredictionHistory.id))
        .group_by(PredictionHistory.prediction_type)
        .all()
    )
    disease_distribution = {d[0]: d[1] for d in disease_counts}
    # Ensure default keys exist for rich analytics
    for dt in ["diabetes", "breast_cancer", "lung_cancer", "oral_cancer", "skin_cancer", "cervical_cancer"]:
        if dt not in disease_distribution:
            disease_distribution[dt] = 0
            
    # 2. Risk Level Breakdown (Bar Chart)
    risk_counts = (
        db.query(PredictionHistory.risk_level, func.count(PredictionHistory.id))
        .group_by(PredictionHistory.risk_level)
        .all()
    )
    risk_breakdown = {r[0]: r[1] for r in risk_counts}
    
    # 3. Gender Statistics
    gender_counts = (
        db.query(User.gender, func.count(User.id))
        .group_by(User.gender)
        .all()
    )
    gender_stats = {g[0] if g[0] else "Unspecified": g[1] for g in gender_counts}

    # 4. Age Distribution
    patients = db.query(User.age).filter(User.age.isnot(None)).all()
    age_groups = {"18-30": 0, "31-45": 0, "46-60": 0, "60+": 0}
    for p in patients:
        age = p[0]
        if age <= 30:
            age_groups["18-30"] += 1
        elif age <= 45:
            age_groups["31-45"] += 1
        elif age <= 60:
            age_groups["46-60"] += 1
        else:
            age_groups["60+"] += 1
            
    # 5. Monthly Prediction Trends computed from actual database records
    predictions_dates = db.query(PredictionHistory.created_at).order_by(PredictionHistory.created_at.asc()).all()
    users_dates = db.query(User.created_at).order_by(User.created_at.asc()).all()
    monthly_map: "OrderedDict[str, dict]" = OrderedDict()

    for (dt,) in predictions_dates:
        if not dt:
            continue
        key = dt.strftime("%Y-%m")
        label = dt.strftime("%b %Y")
        if key not in monthly_map:
            monthly_map[key] = {"month": label, "predictions": 0, "users": 0}
        monthly_map[key]["predictions"] += 1

    for (dt,) in users_dates:
        if not dt:
            continue
        key = dt.strftime("%Y-%m")
        label = dt.strftime("%b %Y")
        if key not in monthly_map:
            monthly_map[key] = {"month": label, "predictions": 0, "users": 0}
        monthly_map[key]["users"] += 1

    monthly_trends = [v for _, v in sorted(monthly_map.items(), key=lambda kv: kv[0])][-6:]
    if not monthly_trends:
        monthly_trends = [{"month": datetime.utcnow().strftime("%b %Y"), "predictions": total_predictions, "users": total_users}]

    return {
        "total_users": total_users,
        "total_patients": total_patients,
        "total_doctors": total_doctors,
        "pending_doctors": pending_doctors,
        "total_predictions": total_predictions,
        "disease_distribution": disease_distribution,
        "risk_breakdown": risk_breakdown,
        "gender_stats": gender_stats,
        "age_groups": age_groups,
        "monthly_trends": monthly_trends
    }

@router.get("/users", response_model=List[UserResponse])
def list_all_users(
    role: Optional[str] = Query(None),
    current_admin: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    query = db.query(User)
    if role:
        query = query.filter(User.role == role)
    return query.order_by(User.created_at.desc()).all()

@router.put("/doctors/{doctor_id}/approve")
def approve_doctor(
    doctor_id: int,
    current_admin: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    doctor = db.query(User).filter(User.id == doctor_id, User.role == "doctor").first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor account not found")
    
    doctor.is_verified = True
    db.commit()
    db.refresh(doctor)
    return {"message": f"Doctor {doctor.full_name} has been approved successfully", "doctor_id": doctor.id, "is_verified": doctor.is_verified}

@router.put("/doctors/{doctor_id}/reject")
def reject_doctor(
    doctor_id: int,
    current_admin: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    doctor = db.query(User).filter(User.id == doctor_id, User.role == "doctor").first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor account not found")
    
    doctor.is_verified = False
    db.commit()
    db.refresh(doctor)
    return {"message": f"Doctor {doctor.full_name} verification revoked/rejected", "doctor_id": doctor.id, "is_verified": doctor.is_verified}

@router.delete("/users/{user_id}")
def delete_user(
    user_id: int,
    current_admin: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    if user_id == current_admin.id:
        raise HTTPException(status_code=400, detail="Admin cannot delete their own account")
        
    user = db.query(User).filter(User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
        
    db.query(Message).filter((Message.sender_id == user_id) | (Message.receiver_id == user_id)).delete(synchronize_session=False)
    db.delete(user)
    db.commit()
    return {"message": f"User {user.email} deleted successfully"}

@router.delete("/reports/{report_id}")
def delete_report(
    report_id: int,
    current_admin: User = Depends(require_role(["admin"])),
    db: Session = Depends(get_db)
):
    report = db.query(PredictionHistory).filter(PredictionHistory.id == report_id).first()
    if not report:
        raise HTTPException(status_code=404, detail="Report not found")
        
    db.delete(report)
    db.commit()
    return {"message": f"Report ID {report_id} deleted successfully"}
