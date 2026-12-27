from fastapi import APIRouter, Depends
from backend.schemas.health import ChatbotRequest, ChatbotResponse
from backend.models.user import User
from backend.api.deps import get_current_user

router = APIRouter(prefix="/chatbot", tags=["AI Chatbot"])

KNOWLEDGE_BASE = [
    {
        "keywords": ["diabetes", "sugar", "glucose", "hba1c"],
        "reply": "Diabetes Mellitus occurs when the pancreas produces insufficient insulin or cells become insulin resistant. Key symptoms include excessive thirst (polydipsia), frequent urination (polyuria), weight loss, and fatigue. Maintaining fasting blood glucose under 100 mg/dL and HbA1c below 5.7% is considered healthy.",
        "actions": ["Run Diabetes Prediction", "View Low-GI Diet Plan"]
    },
    {
        "keywords": ["breast cancer", "mammogram", "breast lump", "nipple"],
        "reply": "Early detection of breast cancer significantly improves treatment outcomes. Warning signs include painless breast lumps, skin dimpling, nipple inversion, or discharge. Monthly self-exams and screening mammograms starting at age 40 (or earlier if family history exists) are standard clinical guidelines.",
        "actions": ["Run Breast Cancer Risk Assessment", "Schedule Mammogram", "Contact Specialist"]
    },
    {
        "keywords": ["lung cancer", "cough", "smoking", "wheezing", "breath"],
        "reply": "Lung cancer is closely linked to active and passive smoking, radon gas, and occupational inhalants. Persistent coughing for over 3 weeks, coughing up blood (hemoptysis), chest pain, and unexplained weight loss require immediate pulmonologist evaluation.",
        "actions": ["Run Lung Cancer Assessment", "View Smoking Cessation Resources"]
    },
    {
        "keywords": ["skin cancer", "mole", "melanoma", "spot", "sunburn"],
        "reply": "Skin cancers like Melanoma, Basal Cell Carcinoma, and Squamous Cell Carcinoma often present as changing moles. Remember the ABCDE rule: Asymmetry, Border irregularity, Color variation, Diameter > 6mm, and Evolution over time. Daily SPF 30+ sunscreen is essential.",
        "actions": ["Run Skin Cancer Assessment", "View ABCDE Guide", "Find Dermatologist"]
    },
    {
        "keywords": ["bmi", "weight", "obese", "overweight", "fat"],
        "reply": "Body Mass Index (BMI) categorizes weight relative to height. Normal BMI ranges from 18.5 to 24.9. A BMI over 25 indicates overweight, while over 30 indicates obesity, increasing risks for cardiovascular disease and Type 2 Diabetes.",
        "actions": ["Calculate My BMI", "Get Personalized Meal Plan", "Log Daily Water"]
    },
    {
        "keywords": ["water", "hydration", "dehydration", "drink"],
        "reply": "Adequate hydration supports renal function, joint lubrication, and cellular metabolism. Adults should aim for 2.5 to 3.5 Liters (about 8-10 glasses) of water daily, adjusted for physical exertion and ambient temperature.",
        "actions": ["Log Water Intake", "Set Hydration Reminders"]
    },
    {
        "keywords": ["emergency", "chest pain", "bleeding", "severe", "hospital"],
        "reply": "CRITICAL HEALTH ALERT: If you or someone near you is experiencing acute chest pain, severe shortness of breath, sudden numbness, or heavy un-controlled bleeding, please call emergency services immediately or visit the nearest Emergency Room.",
        "actions": ["Call Emergency Contacts"]
    }
]

@router.post("/query", response_model=ChatbotResponse)
def ask_health_chatbot(
    req: ChatbotRequest,
    current_user: User = Depends(get_current_user)
):
    query_lower = req.message.lower()
    
    best_match = None
    max_hits = 0
    
    for item in KNOWLEDGE_BASE:
        hits = sum(1 for kw in item["keywords"] if kw in query_lower)
        if hits > max_hits:
            max_hits = hits
            best_match = item
            
    if best_match and max_hits > 0:
        return {
            "reply": best_match["reply"],
            "suggested_actions": best_match["actions"]
        }
    else:
        # General supportive healthcare AI reply
        return {
            "reply": f"Thank you for reaching out, {current_user.full_name}. As your MediPredict AI Assistant, I can help analyze disease risks (Diabetes, Breast/Lung/Oral/Skin/Cervical Cancer) and guide your BMI, hydration, and diet plans. What specific symptoms or questions would you like assistance with today?",
            "suggested_actions": [
                "Run Diabetes Risk Assessment",
                "Calculate BMI & Calories",
                "Check Cancer Screening Tools"
            ]
        }
