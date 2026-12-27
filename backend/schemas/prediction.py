from pydantic import BaseModel, Field
from typing import Optional, Dict, Any, List
from datetime import datetime

# Input Schemas
class DiabetesInput(BaseModel):
    gender: Optional[str] = Field("Female", description="Patient Sex / Gender: Male or Female")
    pregnancies: int = Field(0, ge=0, le=20, description="Number of pregnancies (0 for males)")
    glucose: float = Field(..., ge=40, le=300)
    blood_pressure: float = Field(..., ge=30, le=200)
    skin_thickness: float = Field(..., ge=0, le=100)
    insulin: float = Field(..., ge=0, le=900)
    bmi: float = Field(..., ge=10, le=70)
    diabetes_pedigree: float = Field(..., ge=0.0, le=3.0)
    age: int = Field(..., ge=1, le=120)

class BreastCancerInput(BaseModel):
    radius_mean: float = Field(..., ge=5, le=40)
    texture_mean: float = Field(..., ge=5, le=50)
    perimeter_mean: float = Field(..., ge=30, le=250)
    area_mean: float = Field(..., ge=100, le=3000)
    smoothness_mean: float = Field(..., ge=0.01, le=0.3)
    compactness_mean: float = Field(..., ge=0.01, le=0.5)
    concavity_mean: float = Field(..., ge=0.0, le=0.6)
    concave_points_mean: float = Field(..., ge=0.0, le=0.3)
    symmetry_mean: float = Field(..., ge=0.05, le=0.5)
    fractal_dimension_mean: float = Field(..., ge=0.01, le=0.2)

class LungCancerInput(BaseModel):
    age: int = Field(..., ge=18, le=100)
    smoking: int = Field(..., ge=0, le=1) # 0: No, 1: Yes
    yellow_fingers: int = Field(..., ge=0, le=1)
    anxiety: int = Field(..., ge=0, le=1)
    peer_pressure: int = Field(..., ge=0, le=1)
    chronic_disease: int = Field(..., ge=0, le=1)
    fatigue: int = Field(..., ge=0, le=1)
    allergy: int = Field(..., ge=0, le=1)
    wheezing: int = Field(..., ge=0, le=1)
    alcohol_consuming: int = Field(..., ge=0, le=1)
    coughing: int = Field(..., ge=0, le=1)
    shortness_of_breath: int = Field(..., ge=0, le=1)
    swallowing_difficulty: int = Field(..., ge=0, le=1)
    chest_pain: int = Field(..., ge=0, le=1)

class OralCancerInput(BaseModel):
    age: int = Field(..., ge=18, le=100)
    tobacco_use: int = Field(..., ge=0, le=1)
    alcohol_consumption: int = Field(..., ge=0, le=1)
    betel_quid: int = Field(..., ge=0, le=1)
    oral_hygiene: int = Field(..., ge=0, le=2) # 0: Good, 1: Fair, 2: Poor
    sun_exposure: int = Field(..., ge=0, le=1)
    lesion_presence: int = Field(..., ge=0, le=1)
    difficulty_swallowing: int = Field(..., ge=0, le=1)
    unexplained_bleeding: int = Field(..., ge=0, le=1)

class SkinCancerInput(BaseModel):
    asymmetry: int = Field(..., ge=0, le=1)
    border_irregularity: int = Field(..., ge=0, le=1)
    color_variation: int = Field(..., ge=0, le=1)
    diameter_mm: float = Field(..., ge=0.5, le=30.0)
    evolution_changes: int = Field(..., ge=0, le=1)
    itching_bleeding: int = Field(..., ge=0, le=1)
    sunburn_history: int = Field(..., ge=0, le=1)
    family_history: int = Field(..., ge=0, le=1)
    skin_type: int = Field(..., ge=1, le=6)

class CervicalCancerInput(BaseModel):
    age: int = Field(..., ge=15, le=90)
    num_partners: int = Field(..., ge=0, le=30)
    first_intercourse_age: int = Field(..., ge=10, le=40)
    num_pregnancies: int = Field(..., ge=0, le=20)
    smokes_years: float = Field(..., ge=0, le=50)
    hormonal_contraceptives_years: float = Field(..., ge=0, le=40)
    iud_years: float = Field(..., ge=0, le=30)
    stds_count: int = Field(..., ge=0, le=10)
    hpv_positive: int = Field(..., ge=0, le=1)

# Feature Importance Breakdown Item for SHAP
class FeatureContribution(BaseModel):
    feature: str
    feature_name: str
    value: Any
    contribution: float
    effect: str # "Increases Risk" or "Decreases Risk"

# Response Schema
class PredictionResponse(BaseModel):
    id: Optional[int] = None
    prediction_type: str
    prediction_result: str
    risk_percentage: float
    confidence_score: float
    risk_level: str
    feature_importance: List[FeatureContribution]
    recommendations: List[str]
    causes: Optional[List[str]] = None
    screening_suggestions: Optional[List[str]] = None
    emergency_trigger: bool = False
    doctor_notes: Optional[str] = None
    created_at: Optional[datetime] = None

class AddDoctorNoteRequest(BaseModel):
    prediction_id: int
    doctor_notes: str
    approve_recommendations: bool = True
