import pytest
from fastapi.testclient import TestClient
from backend.main import app

client = TestClient(app)

def test_root_endpoint():
    response = client.get("/")
    assert response.status_code == 200
    assert response.json()["app"] == "MediPredict AI"

def test_login_demo_patient():
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "patient@medipredict.com", "password": "Patient123!"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user_role"] == "patient"

def test_login_demo_doctor():
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "doctor@medipredict.com", "password": "Doctor123!"}
    )
    assert response.status_code == 200
    data = response.json()
    assert "access_token" in data
    assert data["user_role"] == "doctor"

def test_login_invalid_credentials():
    response = client.post(
        "/api/v1/auth/login",
        json={"email": "patient@medipredict.com", "password": "WrongPassword"}
    )
    assert response.status_code == 401

def test_doctor_registration_and_approval_workflow():
    import uuid
    unique_email = f"newdoctor_{uuid.uuid4().hex[:6]}@example.com"
    doc_payload = {
        "full_name": "Dr. Test Approval",
        "email": unique_email,
        "password": "DocPassword123!",
        "specialization": "Cardiology",
        "license_number": "LIC-998877",
        "hospital_affiliation": "City Hospital"
    }

    # 1. Register new doctor
    reg_resp = client.post("/api/v1/auth/register/doctor", json=doc_payload)
    assert reg_resp.status_code == 200
    doc_data = reg_resp.json()
    assert doc_data["is_verified"] is False
    doc_id = doc_data["id"]

    # 2. Attempt login before admin approval -> should fail with 403
    login_resp_before = client.post(
        "/api/v1/auth/login",
        json={"email": unique_email, "password": "DocPassword123!"}
    )
    assert login_resp_before.status_code == 403
    assert "pending admin approval" in login_resp_before.json()["detail"].lower()

    # 3. Admin logs in to obtain admin token
    admin_login_resp = client.post(
        "/api/v1/auth/login",
        json={"email": "admin@medipredict.com", "password": "Admin123!"}
    )
    assert admin_login_resp.status_code == 200
    admin_token = admin_login_resp.json()["access_token"]
    headers = {"Authorization": f"Bearer {admin_token}"}

    # 4. Admin approves the doctor
    approve_resp = client.put(f"/api/v1/admin/doctors/{doc_id}/approve", headers=headers)
    assert approve_resp.status_code == 200
    assert approve_resp.json()["is_verified"] is True

    # 5. Doctor logs in after admin approval -> should succeed with 200
    login_resp_after = client.post(
        "/api/v1/auth/login",
        json={"email": unique_email, "password": "DocPassword123!"}
    )
    assert login_resp_after.status_code == 200
    assert "access_token" in login_resp_after.json()
    assert login_resp_after.json()["user_role"] == "doctor"

