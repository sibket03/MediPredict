from fastapi import APIRouter, Depends
from backend.schemas.health import BMIInput, BMIResponse
from backend.models.user import User
from backend.api.deps import get_current_user

router = APIRouter(prefix="/health", tags=["Health Tools"])

@router.post("/bmi", response_model=BMIResponse)
def calculate_bmi(
    data: BMIInput,
    current_user: User = Depends(get_current_user)
):
    h_meters = data.height_cm / 100.0
    bmi = round(data.weight_kg / (h_meters ** 2), 2)
    
    if bmi < 18.5:
        category = "Underweight"
        healthy_range = f"{round(18.5 * (h_meters ** 2), 1)} kg - {round(24.9 * (h_meters ** 2), 1)} kg"
    elif 18.5 <= bmi <= 24.9:
        category = "Normal Weight"
        healthy_range = f"{round(18.5 * (h_meters ** 2), 1)} kg - {round(24.9 * (h_meters ** 2), 1)} kg"
    elif 25.0 <= bmi <= 29.9:
        category = "Overweight"
        healthy_range = f"{round(18.5 * (h_meters ** 2), 1)} kg - {round(24.9 * (h_meters ** 2), 1)} kg"
    else:
        category = "Obese"
        healthy_range = f"{round(18.5 * (h_meters ** 2), 1)} kg - {round(24.9 * (h_meters ** 2), 1)} kg"

    # Daily Caloric target
    if data.gender.lower() == "male":
        bmr = 10 * data.weight_kg + 6.25 * data.height_cm - 5 * data.age + 5
    else:
        bmr = 10 * data.weight_kg + 6.25 * data.height_cm - 5 * data.age - 161
        
    daily_calories = int(bmr * 1.375)
    recommended_water_ml = int(data.weight_kg * 35)
    
    # Body Fat Percentage estimation formula (Deurenberg)
    gender_factor = 1 if data.gender.lower() == "male" else 0
    body_fat = round((1.20 * bmi) + (0.23 * data.age) - (10.8 * gender_factor) - 5.4, 1)
    body_fat = max(5.0, min(50.0, body_fat))

    exercise_recommendations = [
        "Include 150 minutes of moderate aerobic exercise per week.",
        "Perform strength training exercises 2-3 days per week.",
        "Practice 10 minutes of daily flexibility stretching."
    ]

    return {
        "bmi": bmi,
        "category": category,
        "healthy_weight_range": healthy_range,
        "daily_calories": daily_calories,
        "recommended_water_ml": recommended_water_ml,
        "body_fat_estimate": body_fat,
        "exercise_recommendations": exercise_recommendations
    }
