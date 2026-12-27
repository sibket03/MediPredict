import datetime
from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from typing import List

from backend.database import get_db
from backend.models.user import User
from backend.models.health_log import WaterLog
from backend.schemas.health import WaterLogCreate, WaterLogResponse
from backend.api.deps import get_current_user

router = APIRouter(prefix="/health/water", tags=["Water Tracker"])

@router.post("/log", response_model=WaterLogResponse)
def log_water(
    data: WaterLogCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    today = datetime.date.today()
    log = db.query(WaterLog).filter(WaterLog.user_id == current_user.id, WaterLog.logged_date == today).first()
    
    if log:
        log.amount_ml += data.amount_ml
        if data.daily_goal_ml:
            log.daily_goal_ml = data.daily_goal_ml
    else:
        log = WaterLog(
            user_id=current_user.id,
            amount_ml=data.amount_ml,
            daily_goal_ml=data.daily_goal_ml or 2500,
            logged_date=today
        )
        db.add(log)
        
    db.commit()
    db.refresh(log)
    
    pct = round(min(100.0, (log.amount_ml / log.daily_goal_ml) * 100), 1)
    return {
        "id": log.id,
        "amount_ml": log.amount_ml,
        "daily_goal_ml": log.daily_goal_ml,
        "percentage": pct,
        "logged_date": log.logged_date,
        "created_at": log.created_at
    }

@router.get("/today", response_model=WaterLogResponse)
def get_today_water_log(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    today = datetime.date.today()
    log = db.query(WaterLog).filter(WaterLog.user_id == current_user.id, WaterLog.logged_date == today).first()
    
    if not log:
        log = WaterLog(
            user_id=current_user.id,
            amount_ml=0,
            daily_goal_ml=2500,
            logged_date=today
        )
        db.add(log)
        db.commit()
        db.refresh(log)
        
    pct = round(min(100.0, (log.amount_ml / log.daily_goal_ml) * 100), 1)
    return {
        "id": log.id,
        "amount_ml": log.amount_ml,
        "daily_goal_ml": log.daily_goal_ml,
        "percentage": pct,
        "logged_date": log.logged_date,
        "created_at": log.created_at
    }
