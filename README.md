# MediPredict AI 🩺🤖

**Production-Quality Intelligent Multi-Disease Prediction & Personalized Healthcare Assistant**

MediPredict AI is a comprehensive, production-grade web application built to predict health risks for **Diabetes** and **5 Cancer types** (Breast, Lung, Oral, Skin, Cervical) using Scikit-Learn machine learning models, explainable AI (SHAP values), personalized diet and hydration tracking, interactive chatbot assistance, nearby hospital discovery, PDF report generation, and role-based portals for Patients, Doctors, and Admins.

---

## 🌟 Key Features

1. **Multi-Disease Prediction & AI Diagnostics**:
   - **Diabetes Risk Prediction** (Glucose, Insulin, BMI, Age, Pedigree Function)
   - **5 Cancer Prediction Models**: Breast, Lung, Oral, Skin, and Cervical Cancer
   - **Explainable AI (XAI)**: Visual breakdown of risk factors using SHAP feature importance charts
2. **Health & Wellness Calculators**:
   - **BMI & Health Risk Calculator**
   - **Personalized Diet Recommendation Engine** (tailored to BMI & medical conditions)
   - **Water Intake Tracker & Goal Logger**
3. **Automated PDF Medical Reports**:
   - Generates downloadable clinical PDF summaries with QR codes, health metrics, and recommendations
4. **Interactive AI Medical Chatbot**:
   - Natural language healthcare Q&A assistant for instant medical context and advice
5. **Nearby Hospitals & Clinics Locator**:
   - Geolocation search & filtering by medical specialization, rating, and city
6. **Multi-Role User Portals**:
   - **Patient Portal**: Personalized dashboard, history tracking, metric logging, prediction tool access
   - **Doctor Portal**: Patient case review, medical notes, risk evaluation summary
   - **Admin Portal**: System analytics, user activation/suspension, audit activity logs
7. **Security & Authentication**:
   - JWT authentication, bcrypt password hashing, input validation, CORS protection

---

## 📁 Repository Structure

```
MediPredict/
├── backend/
│   ├── api/                # 14 REST API Routers (auth, users, diabetes, cancer, etc.)
│   ├── ml/                 # Model training scripts & 12 saved joblib models
│   ├── models/             # SQLAlchemy ORM Database Schemas
│   ├── schemas/            # Pydantic Input/Output Validation Schemas
│   ├── services/           # PDF Generation & Chatbot Engines
│   ├── tests/              # Backend pytest unit tests
│   ├── config.py           # Application environment configuration
│   ├── database.py         # SQLAlchemy engine with SQLite/Postgres fallback
│   ├── main.py             # FastAPI entrypoint & seed script
│   ├── requirements.txt    # Python dependencies
│   └── Dockerfile          # Backend Docker container config
├── frontend/
│   ├── src/
│   │   ├── components/     # Reusable UI components (Charts, Navbar, Sidebar, etc.)
│   │   ├── context/        # Auth and Theme context providers
│   │   ├── pages/          # 18 React page components
│   │   ├── services/       # Axios API client
│   │   ├── App.jsx         # App routes & role protection
│   │   └── main.jsx        # React DOM render entry
│   ├── package.json        # NPM dependencies & build scripts
│   ├── vite.config.js      # Vite build configuration
│   └── Dockerfile          # Nginx production frontend container config
├── docker-compose.yml      # Multi-container orchestrator (Postgres + Backend + Frontend)
├── schema.sql              # Database schema DDL & initial seed queries
└── README.md               # Documentation
```
## Team Contribution
- Contributor: Sibket Reyaz
- Role: Project Development and Documentation
- Project: MediPredict AI
