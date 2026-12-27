import os
import joblib
import numpy as np
import pandas as pd
import shap
from typing import Dict, Any, List, Tuple

MODELS_DIR = os.path.join(os.path.dirname(__file__), "..", "ml", "saved_models")

FEATURE_DISPLAY_NAMES = {
    "pregnancies": "Pregnancies Count",
    "glucose": "Glucose Level (mg/dL)",
    "blood_pressure": "Blood Pressure (mmHg)",
    "skin_thickness": "Skin Thickness (mm)",
    "insulin": "Insulin Level (mu U/ml)",
    "bmi": "Body Mass Index (BMI)",
    "diabetes_pedigree": "Diabetes Pedigree Function",
    "age": "Age (years)",
    "radius_mean": "Mean Radius",
    "texture_mean": "Mean Texture",
    "perimeter_mean": "Mean Perimeter",
    "area_mean": "Mean Area",
    "smoothness_mean": "Mean Smoothness",
    "compactness_mean": "Mean Compactness",
    "concavity_mean": "Mean Concavity",
    "concave_points_mean": "Mean Concave Points",
    "symmetry_mean": "Mean Symmetry",
    "fractal_dimension_mean": "Mean Fractal Dimension",
    "smoking": "Smoking Habit",
    "yellow_fingers": "Yellow Fingers",
    "anxiety": "Anxiety Symptoms",
    "peer_pressure": "Peer Exposure",
    "chronic_disease": "Chronic Disease History",
    "fatigue": "Fatigue Levels",
    "allergy": "Allergies",
    "wheezing": "Wheezing",
    "alcohol_consuming": "Alcohol Consumption",
    "coughing": "Persistent Cough",
    "shortness_of_breath": "Shortness of Breath",
    "swallowing_difficulty": "Swallowing Difficulty",
    "chest_pain": "Chest Pain",
    "tobacco_use": "Tobacco Use",
    "alcohol_consumption": "Alcohol Consumption",
    "betel_quid": "Betel Quid Chewing",
    "oral_hygiene": "Oral Hygiene Rating",
    "sun_exposure": "Sun Exposure",
    "lesion_presence": "Oral Lesion/Ulcer",
    "unexplained_bleeding": "Unexplained Bleeding",
    "asymmetry": "Lesion Asymmetry",
    "border_irregularity": "Border Irregularity",
    "color_variation": "Color Variation",
    "diameter_mm": "Lesion Diameter (mm)",
    "evolution_changes": "Recent Evolution/Changes",
    "itching_bleeding": "Itching or Bleeding",
    "sunburn_history": "History of Severe Sunburn",
    "family_history": "Family Skin Cancer History",
    "skin_type": "Fitzpatrick Skin Type",
    "num_partners": "Sexual Partners Count",
    "first_intercourse_age": "First Intercourse Age",
    "num_pregnancies": "Pregnancies Count",
    "smokes_years": "Years of Smoking",
    "hormonal_contraceptives_years": "Contraceptive Use (Years)",
    "iud_years": "IUD Use (Years)",
    "stds_count": "STDs Diagnosed",
    "hpv_positive": "HPV Test Positive"
}

_models_cache = {}

def load_model_and_features(model_name: str) -> Tuple[Any, List[str]]:
    if model_name in _models_cache:
        return _models_cache[model_name]
    
    model_path = os.path.join(MODELS_DIR, f"{model_name}_model.joblib")
    features_path = os.path.join(MODELS_DIR, f"{model_name}_features.joblib")
    
    if not os.path.exists(model_path) or not os.path.exists(features_path):
        raise FileNotFoundError(f"Model or features file not found for {model_name}. Please run train_models.py first.")
        
    model = joblib.load(model_path)
    features = joblib.load(features_path)
    _models_cache[model_name] = (model, features)
    return model, features

def calculate_shap_contributions(model: Any, input_df: pd.DataFrame, feature_names: List[str], gender: str = None) -> List[Dict[str, Any]]:
    try:
        explainer = shap.TreeExplainer(model)
        shap_values = explainer.shap_values(input_df)
        
        # Binary classification SHAP values array handling
        if isinstance(shap_values, list):
            sv = shap_values[1][0] if len(shap_values) > 1 else shap_values[0][0]
        elif len(np.array(shap_values).shape) == 3:
            sv = shap_values[0, :, 1]
        else:
            sv = shap_values[0]
            
    except Exception as e:
        # Robust mathematical fallbacks if TreeExplainer falls back
        feature_importances = getattr(model, "feature_importances_", np.ones(len(feature_names)) / len(feature_names))
        sv = (input_df.values[0] - input_df.values[0].mean()) * feature_importances

    contributions = []
    for feat, val, s_val in zip(feature_names, input_df.values[0], sv):
        effect = "Increases Risk" if s_val > 0 else "Decreases Risk"
        display_name = FEATURE_DISPLAY_NAMES.get(feat, feat.replace("_", " ").title())
        
        # If male, clarify that pregnancy is not applicable biologically
        if feat == "pregnancies" and gender and str(gender).lower() == "male":
            display_name = "Pregnancies (Male - N/A)"
            
        contributions.append({
            "feature": feat,
            "feature_name": display_name,
            "value": float(val),
            "contribution": float(round(s_val, 4)),
            "effect": effect
        })
        
    # Sort by absolute contribution magnitude descending
    contributions.sort(key=lambda x: abs(x["contribution"]), reverse=True)
    return contributions

def predict_disease(model_name: str, input_dict: Dict[str, Any]) -> Dict[str, Any]:
    model, feature_names = load_model_and_features(model_name)
    gender = input_dict.get("gender")
    
    # Format input dataframe with exact feature order
    input_df = pd.DataFrame([input_dict])[feature_names]
    
    # Probability and prediction
    probs = model.predict_proba(input_df)[0]
    risk_prob = float(probs[1]) if len(probs) > 1 else float(probs[0])
    risk_percentage = round(risk_prob * 100, 2)
    
    # Risk Level classification
    if risk_percentage < 25:
        risk_level = "Low"
        result = "Low Risk / Negative"
    elif risk_percentage < 55:
        risk_level = "Moderate"
        result = "Moderate Risk / Monitor"
    elif risk_percentage < 75:
        risk_level = "High"
        result = "High Risk / Attention Required"
    else:
        risk_level = "Critical"
        result = "Critical Risk / Urgent Consultation"
        
    confidence_score = round(float(np.max(probs)) * 100, 2)
    
    # SHAP Explainable AI feature contributions
    shap_contributions = calculate_shap_contributions(model, input_df, feature_names, gender=gender)
    
    # Recommendations based on disease type & risk
    recommendations, causes, screening_suggestions = generate_clinical_recommendations(model_name, risk_level, shap_contributions)
    
    return {
        "prediction_type": model_name,
        "prediction_result": result,
        "risk_percentage": risk_percentage,
        "confidence_score": confidence_score,
        "risk_level": risk_level,
        "feature_importance": shap_contributions,
        "recommendations": recommendations,
        "causes": causes,
        "screening_suggestions": screening_suggestions,
        "emergency_trigger": risk_percentage >= 70
    }

def generate_clinical_recommendations(disease: str, risk_level: str, contributions: List[Dict[str, Any]]) -> Tuple[List[str], List[str], List[str]]:
    top_risk_factors = [c["feature_name"] for c in contributions if c["contribution"] > 0][:3]
    
    causes = [f"Elevated risk associated with {factor}" for factor in top_risk_factors]
    if not causes:
        causes = ["No critical biological risk factors triggered."]

    screening_suggestions = []
    recommendations = []
    
    if disease == "diabetes":
        recommendations = [
            "Maintain a low glycemic index diet rich in soluble fiber.",
            "Engage in at least 30 minutes of moderate aerobic exercise 5 days a week.",
            "Monitor fasting blood glucose levels regularly.",
            "Stay well hydrated with at least 2.5-3 Liters of water daily."
        ]
        screening_suggestions = ["Fasting Blood Glucose Test", "HbA1c Hemoglobin Test", "Oral Glucose Tolerance Test (OGTT)"]
    elif disease == "breast_cancer":
        recommendations = [
            "Perform monthly self-breast examinations.",
            "Schedule annual clinical breast exams with a physician.",
            "Maintain a healthy body weight and limit alcohol consumption."
        ]
        screening_suggestions = ["Diagnostic Mammogram", "Breast Ultrasound", "MRI Scan if high genetic risk"]
    elif disease == "lung_cancer":
        recommendations = [
            "Avoid active smoking and exposure to secondhand smoke.",
            "Utilize protective equipment if exposed to occupational dust/chemicals.",
            "Improve indoor ventilation and air quality."
        ]
        screening_suggestions = ["Low-Dose Computed Tomography (LDCT) Scan", "Chest X-Ray", "Sputum Cytology"]
    elif disease == "oral_cancer":
        recommendations = [
            "Cease all tobacco products and betel quid usage immediately.",
            "Maintain strict daily oral hygiene and regular dental checkups.",
            "Consult a dentist if any unhealing mouth ulcer lasts over 14 days."
        ]
        screening_suggestions = ["Comprehensive Oral Visual & Palpation Exam", "Toluidine Blue Staining", "Oral Biopsy"]
    elif disease == "skin_cancer":
        recommendations = [
            "Apply broad-spectrum SPF 30+ sunscreen daily.",
            "Avoid direct intense sun exposure between 10 AM and 4 PM.",
            "Perform monthly skin self-checks following the ABCDE rule."
        ]
        screening_suggestions = ["Dermatoscopic Examination", "Full-Body Skin Survey", "Skin Excisional Biopsy"]
    elif disease == "cervical_cancer":
        recommendations = [
            "Schedule regular Pap smear and HPV screening tests.",
            "Consider HPV vaccination as recommended by healthcare providers.",
            "Practice safe sex and maintain routine gynecological follow-ups."
        ]
        screening_suggestions = ["Pap Smear Test", "High-Risk HPV DNA Test", "Colposcopy with Biopsy"]
        
    if risk_level in ["High", "Critical"]:
        recommendations.insert(0, "URGENT: Consult a certified specialist physician for formal medical diagnostic evaluation.")
        
    return recommendations, causes, screening_suggestions
