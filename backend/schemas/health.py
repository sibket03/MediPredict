from pydantic import BaseModel, Field
from typing import Optional, List, Dict
from datetime import date, datetime

class BMIInput(BaseModel):
    height_cm: float = Field(..., ge=50, le=250)
    weight_kg: float = Field(..., ge=20, le=300)
    age: int = Field(..., ge=1, le=120)
    gender: str = Field(..., pattern="^(Male|Female|Other)$")

class BMIResponse(BaseModel):
    bmi: float
    category: str # Underweight, Normal, Overweight, Obese
    healthy_weight_range: str
    daily_calories: int
    recommended_water_ml: int
    body_fat_estimate: float
    exercise_recommendations: List[str]

class DietPlanRequest(BaseModel):
    bmi: float
    age: int
    gender: str
    weight_kg: Optional[float] = 70.0
    height_cm: Optional[float] = 175.0
    activity_level: Optional[str] = "moderate" # sedentary, light, moderate, active, extra_active
    goal: Optional[str] = "maintenance" # weight_loss, maintenance, muscle_gain, diabetes_care, heart_health
    diabetes_risk: Optional[str] = "Low Risk"
    cancer_risk: Optional[str] = "Low Risk"

class MealItem(BaseModel):
    title: str
    items: List[str]
    calories: int

class DietPlanResponse(BaseModel):
    breakfast: MealItem
    lunch: MealItem
    dinner: MealItem
    snacks: MealItem
    total_calories: int
    bmr: int
    tdee: int
    protein_g: int
    carbs_g: int
    fat_g: int
    macros: Dict[str, str] # Protein, Carbs, Fat percentages
    dietary_tips: List[str]
    goal: str

class WaterLogCreate(BaseModel):
    amount_ml: int = Field(..., ge=50, le=5000)
    daily_goal_ml: Optional[int] = 2500

class WaterLogResponse(BaseModel):
    id: int
    amount_ml: int
    daily_goal_ml: int
    percentage: float
    logged_date: date
    created_at: datetime

    class Config:
        from_attributes = True

class HealthScoreResponse(BaseModel):
    overall_score: float # 0 to 100
    category: str # Excellent, Good, Fair, Needs Improvement
    subscores: Dict[str, float] # bmi, diabetes, cancer, water, lifestyle
    suggestions: List[str]

class ChatbotRequest(BaseModel):
    message: str

class ChatbotResponse(BaseModel):
    reply: str
    suggested_actions: Optional[List[str]] = None
