import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

def get_auth_token(email="patient@medipredict.com", password="Patient123!"):
    response = client.post(
        "/api/v1/auth/login",
        json={"email": email, "password": password}
    )
    return response.json()["access_token"]

def test_bmi_calculator():
    token = get_auth_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    payload = {
        "height_cm": 175.0,
        "weight_kg": 75.0,
        "age": 30,
        "gender": "Male"
    }
    response = client.post("/api/v1/health/bmi", json=payload, headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert data["bmi"] == 24.49
    assert data["category"] == "Normal Weight"

def test_diabetes_prediction():
    token = get_auth_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    payload = {
        "gender": "Female",
        "pregnancies": 2,
        "glucose": 140.0,
        "blood_pressure": 80.0,
        "skin_thickness": 25.0,
        "insulin": 120.0,
        "bmi": 31.5,
        "diabetes_pedigree": 0.65,
        "age": 45
    }
    response = client.post("/api/v1/predict/diabetes", json=payload, headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "risk_percentage" in data
    assert "feature_importance" in data
    assert len(data["feature_importance"]) > 0

def test_diabetes_prediction_male():
    token = get_auth_token()
    headers = {"Authorization": f"Bearer {token}"}
    
    # Send male payload with pregnancies omitted or 0
    payload = {
        "gender": "Male",
        "pregnancies": 0,
        "glucose": 155.0,
        "blood_pressure": 85.0,
        "skin_thickness": 28.0,
        "insulin": 130.0,
        "bmi": 30.0,
        "diabetes_pedigree": 0.55,
        "age": 50
    }
    response = client.post("/api/v1/predict/diabetes", json=payload, headers=headers)
    assert response.status_code == 200
    data = response.json()
    assert "risk_percentage" in data
    
    # Verify male pregnancies display label
    features = {f["feature"]: f for f in data["feature_importance"]}
    assert "pregnancies" in features
    assert features["pregnancies"]["value"] == 0.0
    assert "Male" in features["pregnancies"]["feature_name"]

