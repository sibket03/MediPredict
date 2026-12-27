from typing import Dict, Any, List

def calculate_overall_health_score(
    bmi: float = 24.0,
    diabetes_risk: float = 15.0,
    max_cancer_risk: float = 10.0,
    water_compliance: float = 85.0
) -> Dict[str, Any]:
    # 1. BMI Subscore (Weight out of 25)
    if 18.5 <= bmi <= 24.9:
        bmi_score = 25.0
    elif 25.0 <= bmi <= 29.9:
        bmi_score = 18.0
    elif 16.0 <= bmi < 18.5 or 30.0 <= bmi <= 34.9:
        bmi_score = 12.0
    else:
        bmi_score = 5.0
        
    # 2. Diabetes Risk Subscore (Weight out of 30)
    diabetes_score = max(0.0, 30.0 * (1.0 - (diabetes_risk / 100.0)))
    
    # 3. Cancer Risk Subscore (Weight out of 30)
    cancer_score = max(0.0, 30.0 * (1.0 - (max_cancer_risk / 100.0)))
    
    # 4. Water Compliance Subscore (Weight out of 15)
    water_score = min(15.0, 15.0 * (water_compliance / 100.0))
    
    overall_score = round(bmi_score + diabetes_score + cancer_score + water_score, 1)
    
    if overall_score >= 85:
        category = "Optimal Health"
    elif overall_score >= 70:
        category = "Good Condition"
    elif overall_score >= 50:
        category = "Fair / Moderate Attention Needed"
    else:
        category = "High Health Risk / Action Required"
        
    suggestions = []
    if bmi_score < 20:
        suggestions.append("Optimize weight through tailored physical activity and caloric balance.")
    if diabetes_score < 22:
        suggestions.append("Reduce refined sugar intake and monitor blood glucose levels.")
    if cancer_score < 22:
        suggestions.append("Schedule proactive clinical screenings for high-risk symptoms.")
    if water_score < 12:
        suggestions.append("Increase daily water intake to reach your 2,500 mL hydration target.")
        
    if not suggestions:
        suggestions.append("Great job! Keep maintaining your current active and balanced lifestyle.")

    return {
        "overall_score": overall_score,
        "category": category,
        "subscores": {
            "bmi_subscore": round(bmi_score, 1),
            "diabetes_subscore": round(diabetes_score, 1),
            "cancer_subscore": round(cancer_score, 1),
            "water_subscore": round(water_score, 1)
        },
        "suggestions": suggestions
    }
