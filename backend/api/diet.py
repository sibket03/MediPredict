from fastapi import APIRouter, Depends
from backend.schemas.health import DietPlanRequest, DietPlanResponse
from backend.services.diet_engine import generate_personalized_diet
from backend.models.user import User
from backend.api.deps import get_current_user

router = APIRouter(prefix="/health", tags=["Health Tools"])

@router.post("/diet-plan", response_model=DietPlanResponse)
def get_diet_plan(
    req: DietPlanRequest,
    current_user: User = Depends(get_current_user)
):
    diet = generate_personalized_diet(
        bmi=req.bmi,
        age=req.age,
        gender=req.gender,
        weight_kg=req.weight_kg or 70.0,
        height_cm=req.height_cm or 175.0,
        activity_level=req.activity_level or "moderate",
        goal=req.goal or "maintenance",
        diabetes_risk=req.diabetes_risk,
        cancer_risk=req.cancer_risk
    )
    return diet
