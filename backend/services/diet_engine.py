from typing import Dict, Any, List

def generate_personalized_diet(
    bmi: float,
    age: int,
    gender: str,
    weight_kg: float = 70.0,
    height_cm: float = 175.0,
    activity_level: str = "moderate",
    goal: str = "maintenance",
    diabetes_risk: str = "Low Risk",
    cancer_risk: str = "Low Risk"
) -> Dict[str, Any]:
    # 1. Calculate BMR using Mifflin-St Jeor Equation
    if gender.lower() == "male":
        bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age + 5
    else:
        bmr = 10 * weight_kg + 6.25 * height_cm - 5 * age - 161
    bmr = max(int(bmr), 1200)

    # 2. Activity Multipliers (Workout Level)
    activity_multipliers = {
        "sedentary": 1.2,        # Little or no exercise
        "light": 1.375,         # Light exercise 1-3 days/week
        "moderate": 1.55,       # Moderate exercise 3-5 days/week
        "active": 1.725,        # Hard exercise 6-7 days/week
        "extra_active": 1.9     # Very hard daily exercise / physical job
    }
    multiplier = activity_multipliers.get(activity_level.lower(), 1.55)
    tdee = int(bmr * multiplier)

    # 3. Goal Caloric Target Adjustment
    goal_label = "Weight Maintenance & Optimal Energy"
    target_calories = tdee

    if goal == "weight_loss":
        target_calories = max(int(tdee - 500), 1200)
        goal_label = "Caloric Deficit for Sustainable Weight Loss (-500 kcal)"
    elif goal == "muscle_gain":
        target_calories = int(tdee + 350)
        goal_label = "Caloric Surplus for Lean Muscle Growth (+350 kcal)"
    elif goal == "diabetes_care":
        target_calories = max(int(tdee - 300), 1300)
        goal_label = "Glycemic Control & Insulin Sensitivity (-300 kcal)"
    elif goal == "heart_health":
        target_calories = int(tdee)
        goal_label = "Mediterranean Cardiovascular & Endothelial Health"

    is_diabetic_risk = diabetes_risk in ["High", "Critical", "Moderate"] or goal == "diabetes_care"
    is_cancer_risk = cancer_risk in ["High", "Critical", "Moderate"]

    # 4. Macro Ratio & Grams Calculation
    if is_diabetic_risk:
        p_pct, c_pct, f_pct = 0.30, 0.35, 0.35
        macro_dict = {"Protein": "30%", "Carbohydrates": "35%", "Fat": "35%"}
    elif goal == "muscle_gain":
        p_pct, c_pct, f_pct = 0.30, 0.45, 0.25
        macro_dict = {"Protein": "30%", "Carbohydrates": "45%", "Fat": "25%"}
    elif is_cancer_risk or goal == "heart_health":
        p_pct, c_pct, f_pct = 0.25, 0.45, 0.30
        macro_dict = {"Protein": "25%", "Carbohydrates": "45%", "Fat": "30%"}
    else:
        p_pct, c_pct, f_pct = 0.25, 0.50, 0.25
        macro_dict = {"Protein": "25%", "Carbohydrates": "50%", "Fat": "25%"}

    protein_g = int((target_calories * p_pct) / 4)
    carbs_g = int((target_calories * c_pct) / 4)
    fat_g = int((target_calories * f_pct) / 9)

    # 5. Meal Plan Items
    if is_diabetic_risk:
        breakfast = {
            "title": "Low-GI Anti-Diabetic Breakfast",
            "items": ["Steel-cut oats with cinnamon & chia seeds", "Boiled egg whites (3)", "Unsweetened green tea or almond milk"],
            "calories": int(target_calories * 0.25)
        }
        lunch = {
            "title": "High-Fiber Lean Protein Lunch",
            "items": ["Grilled chicken breast or tofu salad", "Quinoa with steamed broccoli & spinach", "Extra virgin olive oil vinaigrette"],
            "calories": int(target_calories * 0.35)
        }
        dinner = {
            "title": "Low-Carb Glycemic Controlled Dinner",
            "items": ["Baked salmon fillet or grilled paneer", "Roasted asparagus & zucchini", "Cauliflower mash"],
            "calories": int(target_calories * 0.25)
        }
        snacks = {
            "title": "Blood Sugar Stabilization Snack",
            "items": ["Handful of raw almonds & walnuts", "Sliced cucumber with hummus"],
            "calories": int(target_calories * 0.15)
        }
        tips = [
            "Avoid sugary beverages, fruit juices, and refined white flour.",
            "Incorporate cinnamon into breakfast to enhance insulin sensitivity.",
            "Eat meals at consistent 4-hour intervals daily."
        ]
    elif is_cancer_risk or goal == "heart_health":
        breakfast = {
            "title": "Antioxidant-Rich Cellular Support Breakfast",
            "items": ["Organic berry smoothie with flaxseed & plant protein", "Whole grain toast with avocado"],
            "calories": int(target_calories * 0.25)
        }
        lunch = {
            "title": "Cruciferous Superfood Bowl",
            "items": ["Steamed kale, Brussels sprouts & carrots", "Wild brown rice", "Grilled lean fish or edamame"],
            "calories": int(target_calories * 0.35)
        }
        dinner = {
            "title": "Anti-Inflammatory Dinner",
            "items": ["Turmeric-infused lentil soup (Dal)", "Roasted sweet potatoes", "Mixed green salad with crushed walnuts"],
            "calories": int(target_calories * 0.25)
        }
        snacks = {
            "title": "Polyphenol & Heart Boost",
            "items": ["Green tea (rich in EGCG)", "Dark chocolate (85%+ cocoa)", "Fresh organic blueberries"],
            "calories": int(target_calories * 0.15)
        }
        tips = [
            "Consume cruciferous vegetables daily (broccoli, cauliflower, kale).",
            "Minimize processed meats, charbroiled foods, and refined oils.",
            "Include turmeric, garlic, and ginger for natural cardioprotective benefits."
        ]
    else:
        breakfast = {
            "title": "Vitality Balanced Power Breakfast",
            "items": ["Scrambled eggs with spinach & mushrooms", "Whole wheat sourdough toast", "Fresh apple or grapefruit"],
            "calories": int(target_calories * 0.25)
        }
        lunch = {
            "title": "Mediterranean Energy Fuel Lunch",
            "items": ["Grilled turkey or chickpea Mediterranean salad", "Whole grain pita with tzatziki", "Steamed asparagus"],
            "calories": int(target_calories * 0.35)
        }
        dinner = {
            "title": "Nutrient-Dense Recovery Dinner",
            "items": ["Pan-seared cod or grilled tofu", "Brown rice pilaf", "Steamed green beans & bell peppers"],
            "calories": int(target_calories * 0.25)
        }
        snacks = {
            "title": "Mid-Day Performance Refreshment",
            "items": ["Low-fat Greek yogurt with raspberries", "Mixed raw nuts (almonds, cashews)"],
            "calories": int(target_calories * 0.15)
        }
        tips = [
            "Maintain consistent hydration: drink 500 mL water upon waking up.",
            "Balance protein and complex carbs within 45 minutes of workouts.",
            "Avoid eating large meals within 2 hours of bedtime."
        ]

    return {
        "breakfast": breakfast,
        "lunch": lunch,
        "dinner": dinner,
        "snacks": snacks,
        "total_calories": target_calories,
        "bmr": bmr,
        "tdee": tdee,
        "protein_g": protein_g,
        "carbs_g": carbs_g,
        "fat_g": fat_g,
        "macros": macro_dict,
        "dietary_tips": tips,
        "goal": goal_label
    }
