import os
import joblib
import numpy as np
import pandas as pd
from sklearn.ensemble import RandomForestClassifier, GradientBoostingClassifier
from sklearn.model_selection import train_test_split
from sklearn.metrics import accuracy_score, roc_auc_score

MODELS_DIR = os.path.join(os.path.dirname(__file__), "saved_models")
os.makedirs(MODELS_DIR, exist_ok=True)

def generate_and_train_diabetes():
    print("Training Diabetes Model...")
    np.random.seed(42)
    n_samples = 1500
    
    age = np.random.randint(21, 80, n_samples)
    pregnancies = np.random.randint(0, 15, n_samples)
    glucose = np.random.normal(120, 35, n_samples).clip(70, 230)
    blood_pressure = np.random.normal(72, 12, n_samples).clip(40, 130)
    skin_thickness = np.random.normal(20, 10, n_samples).clip(0, 60)
    insulin = np.random.normal(80, 50, n_samples).clip(0, 400)
    bmi = np.random.normal(32, 7, n_samples).clip(18, 60)
    diabetes_pedigree = np.random.exponential(0.47, n_samples).clip(0.08, 2.4)
    
    # Calculate logit risk score based on medical logic
    score = (
        0.04 * (glucose - 100) +
        0.08 * (bmi - 25) +
        0.03 * (age - 30) +
        0.8 * diabetes_pedigree +
        0.02 * (insulin - 70) +
        0.05 * pregnancies - 1.5
    )
    prob = 1 / (1 + np.exp(-score))
    target = (prob > 0.45).astype(int)
    
    df = pd.DataFrame({
        'pregnancies': pregnancies,
        'glucose': glucose,
        'blood_pressure': blood_pressure,
        'skin_thickness': skin_thickness,
        'insulin': insulin,
        'bmi': bmi,
        'diabetes_pedigree': diabetes_pedigree,
        'age': age,
        'target': target
    })
    
    X = df.drop(columns=['target'])
    y = df['target']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    model = RandomForestClassifier(n_estimators=100, max_depth=6, random_state=42)
    model.fit(X_train, y_train)
    
    acc = accuracy_score(y_test, model.predict(X_test))
    print(f"Diabetes Model Trained. Accuracy: {acc:.4f}")
    
    joblib.dump(model, os.path.join(MODELS_DIR, "diabetes_model.joblib"))
    joblib.dump(list(X.columns), os.path.join(MODELS_DIR, "diabetes_features.joblib"))


def generate_and_train_breast_cancer():
    print("Training Breast Cancer Model...")
    np.random.seed(42)
    n_samples = 1200
    
    radius_mean = np.random.normal(14, 3.5, n_samples).clip(6, 28)
    texture_mean = np.random.normal(19, 4.3, n_samples).clip(9, 40)
    perimeter_mean = radius_mean * 6.28 * 0.9 + np.random.normal(0, 2, n_samples)
    area_mean = np.pi * (radius_mean ** 2) + np.random.normal(0, 10, n_samples)
    smoothness_mean = np.random.normal(0.096, 0.014, n_samples).clip(0.05, 0.16)
    compactness_mean = np.random.normal(0.104, 0.05, n_samples).clip(0.02, 0.34)
    concavity_mean = np.random.normal(0.088, 0.07, n_samples).clip(0.0, 0.42)
    concave_points_mean = concavity_mean * 0.5 + np.random.normal(0, 0.01, n_samples)
    symmetry_mean = np.random.normal(0.18, 0.027, n_samples).clip(0.1, 0.3)
    fractal_dimension_mean = np.random.normal(0.062, 0.007, n_samples).clip(0.05, 0.09)
    
    score = (
        0.3 * (radius_mean - 14) +
        0.002 * (area_mean - 600) +
        15.0 * concavity_mean +
        20.0 * concave_points_mean +
        10.0 * compactness_mean - 1.2
    )
    prob = 1 / (1 + np.exp(-score))
    target = (prob > 0.5).astype(int)
    
    df = pd.DataFrame({
        'radius_mean': radius_mean,
        'texture_mean': texture_mean,
        'perimeter_mean': perimeter_mean,
        'area_mean': area_mean,
        'smoothness_mean': smoothness_mean,
        'compactness_mean': compactness_mean,
        'concavity_mean': concavity_mean,
        'concave_points_mean': concave_points_mean,
        'symmetry_mean': symmetry_mean,
        'fractal_dimension_mean': fractal_dimension_mean,
        'target': target
    })
    
    X = df.drop(columns=['target'])
    y = df['target']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    model = GradientBoostingClassifier(n_estimators=100, max_depth=4, random_state=42)
    model.fit(X_train, y_train)
    
    acc = accuracy_score(y_test, model.predict(X_test))
    print(f"Breast Cancer Model Trained. Accuracy: {acc:.4f}")
    
    joblib.dump(model, os.path.join(MODELS_DIR, "breast_cancer_model.joblib"))
    joblib.dump(list(X.columns), os.path.join(MODELS_DIR, "breast_cancer_features.joblib"))


def generate_and_train_lung_cancer():
    print("Training Lung Cancer Model...")
    np.random.seed(42)
    n_samples = 1000
    
    age = np.random.randint(30, 85, n_samples)
    smoking = np.random.choice([0, 1], size=n_samples, p=[0.4, 0.6])
    yellow_fingers = np.random.choice([0, 1], size=n_samples, p=[0.6, 0.4])
    anxiety = np.random.choice([0, 1], size=n_samples, p=[0.5, 0.5])
    peer_pressure = np.random.choice([0, 1], size=n_samples, p=[0.5, 0.5])
    chronic_disease = np.random.choice([0, 1], size=n_samples, p=[0.5, 0.5])
    fatigue = np.random.choice([0, 1], size=n_samples, p=[0.4, 0.6])
    allergy = np.random.choice([0, 1], size=n_samples, p=[0.5, 0.5])
    wheezing = np.random.choice([0, 1], size=n_samples, p=[0.6, 0.4])
    alcohol_consuming = np.random.choice([0, 1], size=n_samples, p=[0.5, 0.5])
    coughing = np.random.choice([0, 1], size=n_samples, p=[0.4, 0.6])
    shortness_of_breath = np.random.choice([0, 1], size=n_samples, p=[0.5, 0.5])
    swallowing_difficulty = np.random.choice([0, 1], size=n_samples, p=[0.7, 0.3])
    chest_pain = np.random.choice([0, 1], size=n_samples, p=[0.6, 0.4])
    
    score = (
        1.5 * smoking +
        1.2 * coughing +
        1.0 * wheezing +
        1.3 * chest_pain +
        0.8 * shortness_of_breath +
        0.9 * swallowing_difficulty +
        0.7 * yellow_fingers +
        0.03 * (age - 50) - 2.5
    )
    prob = 1 / (1 + np.exp(-score))
    target = (prob > 0.5).astype(int)
    
    df = pd.DataFrame({
        'age': age,
        'smoking': smoking,
        'yellow_fingers': yellow_fingers,
        'anxiety': anxiety,
        'peer_pressure': peer_pressure,
        'chronic_disease': chronic_disease,
        'fatigue': fatigue,
        'allergy': allergy,
        'wheezing': wheezing,
        'alcohol_consuming': alcohol_consuming,
        'coughing': coughing,
        'shortness_of_breath': shortness_of_breath,
        'swallowing_difficulty': swallowing_difficulty,
        'chest_pain': chest_pain,
        'target': target
    })
    
    X = df.drop(columns=['target'])
    y = df['target']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    model = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
    model.fit(X_train, y_train)
    
    acc = accuracy_score(y_test, model.predict(X_test))
    print(f"Lung Cancer Model Trained. Accuracy: {acc:.4f}")
    
    joblib.dump(model, os.path.join(MODELS_DIR, "lung_cancer_model.joblib"))
    joblib.dump(list(X.columns), os.path.join(MODELS_DIR, "lung_cancer_features.joblib"))


def generate_and_train_oral_cancer():
    print("Training Oral Cancer Model...")
    np.random.seed(42)
    n_samples = 1000
    
    age = np.random.randint(25, 80, n_samples)
    tobacco_use = np.random.choice([0, 1], size=n_samples, p=[0.5, 0.5])
    alcohol_consumption = np.random.choice([0, 1], size=n_samples, p=[0.5, 0.5])
    betel_quid = np.random.choice([0, 1], size=n_samples, p=[0.7, 0.3])
    oral_hygiene = np.random.choice([0, 1, 2], size=n_samples, p=[0.3, 0.4, 0.3]) # 0: Good, 1: Moderate, 2: Poor
    sun_exposure = np.random.choice([0, 1], size=n_samples, p=[0.6, 0.4])
    lesion_presence = np.random.choice([0, 1], size=n_samples, p=[0.7, 0.3])
    difficulty_swallowing = np.random.choice([0, 1], size=n_samples, p=[0.8, 0.2])
    unexplained_bleeding = np.random.choice([0, 1], size=n_samples, p=[0.8, 0.2])
    
    score = (
        1.6 * tobacco_use +
        1.4 * betel_quid +
        1.8 * lesion_presence +
        1.2 * unexplained_bleeding +
        0.8 * oral_hygiene +
        0.7 * alcohol_consumption +
        0.02 * (age - 45) - 2.8
    )
    prob = 1 / (1 + np.exp(-score))
    target = (prob > 0.45).astype(int)
    
    df = pd.DataFrame({
        'age': age,
        'tobacco_use': tobacco_use,
        'alcohol_consumption': alcohol_consumption,
        'betel_quid': betel_quid,
        'oral_hygiene': oral_hygiene,
        'sun_exposure': sun_exposure,
        'lesion_presence': lesion_presence,
        'difficulty_swallowing': difficulty_swallowing,
        'unexplained_bleeding': unexplained_bleeding,
        'target': target
    })
    
    X = df.drop(columns=['target'])
    y = df['target']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    model = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
    model.fit(X_train, y_train)
    
    acc = accuracy_score(y_test, model.predict(X_test))
    print(f"Oral Cancer Model Trained. Accuracy: {acc:.4f}")
    
    joblib.dump(model, os.path.join(MODELS_DIR, "oral_cancer_model.joblib"))
    joblib.dump(list(X.columns), os.path.join(MODELS_DIR, "oral_cancer_features.joblib"))


def generate_and_train_skin_cancer():
    print("Training Skin Cancer Model...")
    np.random.seed(42)
    n_samples = 1000
    
    asymmetry = np.random.choice([0, 1], size=n_samples, p=[0.6, 0.4])
    border_irregularity = np.random.choice([0, 1], size=n_samples, p=[0.6, 0.4])
    color_variation = np.random.choice([0, 1], size=n_samples, p=[0.5, 0.5])
    diameter_mm = np.random.normal(5.5, 2.5, n_samples).clip(1.0, 16.0)
    evolution_changes = np.random.choice([0, 1], size=n_samples, p=[0.7, 0.3])
    itching_bleeding = np.random.choice([0, 1], size=n_samples, p=[0.75, 0.25])
    sunburn_history = np.random.choice([0, 1], size=n_samples, p=[0.5, 0.5])
    family_history = np.random.choice([0, 1], size=n_samples, p=[0.8, 0.2])
    skin_type = np.random.choice([1, 2, 3, 4, 5, 6], size=n_samples, p=[0.15, 0.25, 0.3, 0.15, 0.1, 0.05])
    
    score = (
        1.5 * asymmetry +
        1.4 * border_irregularity +
        1.2 * color_variation +
        0.3 * (diameter_mm - 6.0) +
        1.6 * evolution_changes +
        1.1 * family_history +
        0.9 * sunburn_history - 2.5
    )
    prob = 1 / (1 + np.exp(-score))
    target = (prob > 0.45).astype(int)
    
    df = pd.DataFrame({
        'asymmetry': asymmetry,
        'border_irregularity': border_irregularity,
        'color_variation': color_variation,
        'diameter_mm': diameter_mm,
        'evolution_changes': evolution_changes,
        'itching_bleeding': itching_bleeding,
        'sunburn_history': sunburn_history,
        'family_history': family_history,
        'skin_type': skin_type,
        'target': target
    })
    
    X = df.drop(columns=['target'])
    y = df['target']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    model = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
    model.fit(X_train, y_train)
    
    acc = accuracy_score(y_test, model.predict(X_test))
    print(f"Skin Cancer Model Trained. Accuracy: {acc:.4f}")
    
    joblib.dump(model, os.path.join(MODELS_DIR, "skin_cancer_model.joblib"))
    joblib.dump(list(X.columns), os.path.join(MODELS_DIR, "skin_cancer_features.joblib"))


def generate_and_train_cervical_cancer():
    print("Training Cervical Cancer Model...")
    np.random.seed(42)
    n_samples = 1000
    
    age = np.random.randint(18, 70, n_samples)
    num_partners = np.random.randint(1, 8, n_samples)
    first_intercourse_age = np.random.randint(14, 26, n_samples)
    num_pregnancies = np.random.randint(0, 7, n_samples)
    smokes_years = np.random.choice([0, 1, 5, 10, 15, 20], size=n_samples, p=[0.6, 0.15, 0.1, 0.08, 0.04, 0.03])
    hormonal_contraceptives_years = np.random.choice([0, 1, 3, 5, 10], size=n_samples, p=[0.4, 0.25, 0.15, 0.12, 0.08])
    iud_years = np.random.choice([0, 1, 3, 5], size=n_samples, p=[0.7, 0.15, 0.1, 0.05])
    stds_count = np.random.choice([0, 1, 2, 3], size=n_samples, p=[0.8, 0.12, 0.05, 0.03])
    hpv_positive = np.random.choice([0, 1], size=n_samples, p=[0.88, 0.12])
    
    score = (
        2.2 * hpv_positive +
        0.8 * stds_count +
        0.08 * smokes_years +
        0.06 * hormonal_contraceptives_years +
        0.15 * (num_partners - 2) +
        0.03 * (age - 30) - 2.8
    )
    prob = 1 / (1 + np.exp(-score))
    target = (prob > 0.4).astype(int)
    
    df = pd.DataFrame({
        'age': age,
        'num_partners': num_partners,
        'first_intercourse_age': first_intercourse_age,
        'num_pregnancies': num_pregnancies,
        'smokes_years': smokes_years,
        'hormonal_contraceptives_years': hormonal_contraceptives_years,
        'iud_years': iud_years,
        'stds_count': stds_count,
        'hpv_positive': hpv_positive,
        'target': target
    })
    
    X = df.drop(columns=['target'])
    y = df['target']
    
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    model = RandomForestClassifier(n_estimators=100, max_depth=5, random_state=42)
    model.fit(X_train, y_train)
    
    acc = accuracy_score(y_test, model.predict(X_test))
    print(f"Cervical Cancer Model Trained. Accuracy: {acc:.4f}")
    
    joblib.dump(model, os.path.join(MODELS_DIR, "cervical_cancer_model.joblib"))
    joblib.dump(list(X.columns), os.path.join(MODELS_DIR, "cervical_cancer_features.joblib"))


if __name__ == "__main__":
    generate_and_train_diabetes()
    generate_and_train_breast_cancer()
    generate_and_train_lung_cancer()
    generate_and_train_oral_cancer()
    generate_and_train_skin_cancer()
    generate_and_train_cervical_cancer()
    print("All ML models trained and saved successfully!")
