-- MediPredict AI Database Schema (PostgreSQL)

CREATE TABLE IF NOT EXISTS users (
    id SERIAL PRIMARY KEY,
    email VARCHAR(255) UNIQUE NOT NULL,
    hashed_password VARCHAR(255) NOT NULL,
    full_name VARCHAR(255) NOT NULL,
    role VARCHAR(50) NOT NULL DEFAULT 'patient', -- 'patient', 'doctor', 'admin'
    age INT,
    gender VARCHAR(50),
    height_cm FLOAT,
    weight_kg FLOAT,
    phone VARCHAR(50),
    avatar_url VARCHAR(255),
    specialization VARCHAR(255),
    license_number VARCHAR(100),
    hospital_affiliation VARCHAR(255),
    is_active BOOLEAN DEFAULT TRUE,
    is_verified BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS prediction_history (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    prediction_type VARCHAR(100) NOT NULL, -- 'Diabetes', 'Breast Cancer', 'Lung Cancer', etc.
    risk_percentage FLOAT NOT NULL,
    risk_level VARCHAR(50) NOT NULL, -- 'Low', 'Moderate', 'High'
    input_data JSONB NOT NULL,
    feature_importance JSONB NOT NULL,
    recommendations JSONB NOT NULL,
    pdf_report_path VARCHAR(255),
    created_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS health_logs (
    id SERIAL PRIMARY KEY,
    user_id INT NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    log_type VARCHAR(50) NOT NULL, -- 'water', 'diet', 'bmi'
    metric_value FLOAT NOT NULL,
    notes TEXT,
    logged_at TIMESTAMP WITH TIME ZONE DEFAULT CURRENT_TIMESTAMP
);

CREATE TABLE IF NOT EXISTS hospitals (
    id SERIAL PRIMARY KEY,
    name VARCHAR(255) NOT NULL,
    city VARCHAR(100) NOT NULL,
    state VARCHAR(100) NOT NULL,
    address TEXT NOT NULL,
    phone VARCHAR(50) NOT NULL,
    specialization VARCHAR(255) NOT NULL,
    rating FLOAT DEFAULT 4.5,
    latitude FLOAT NOT NULL,
    longitude FLOAT NOT NULL
);

-- Seed Default Admin
INSERT INTO users (email, hashed_password, full_name, role, is_active, is_verified)
VALUES (
    'admin@medipredict.com',
    '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', -- Admin123!
    'System Admin',
    'admin',
    TRUE,
    TRUE
) ON CONFLICT (email) DO NOTHING;

-- Seed Default Doctor
INSERT INTO users (email, hashed_password, full_name, role, specialization, license_number, hospital_affiliation, is_active, is_verified)
VALUES (
    'doctor@medipredict.com',
    '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', -- Doctor123!
    'Dr. Sarah Jenkins, M.D.',
    'doctor',
    'Oncology & Endocrinology',
    'MD-99482-US',
    'Apollo Super Specialty Hospital',
    TRUE,
    TRUE
) ON CONFLICT (email) DO NOTHING;

-- Seed Default Patient
INSERT INTO users (email, hashed_password, full_name, role, age, gender, height_cm, weight_kg, phone, is_active, is_verified)
VALUES (
    'patient@medipredict.com',
    '$2b$12$EixZaYVK1fsbw1ZfbX3OXePaWxn96p36WQoeG6Lruj3vjPGga31lW', -- Patient123!
    'John Doe',
    'patient',
    42,
    'Male',
    175.0,
    82.0,
    '+1 (555) 234-5678',
    TRUE,
    TRUE
) ON CONFLICT (email) DO NOTHING;
