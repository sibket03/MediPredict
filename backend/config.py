import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    PROJECT_NAME: str = "MediPredict AI"
    VERSION: str = "1.0.0"
    API_V1_STR: str = "/api/v1"
    
    SECRET_KEY: str = os.getenv("SECRET_KEY", "medipredict_secret_jwt_key_2026_super_secure_987654321")
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days
    
    # Fallback to local SQLite if Postgres is unavailable
    DATABASE_URL: str = os.getenv("DATABASE_URL", "sqlite:///./medipredict.db")
    
    UPLOAD_DIR: str = os.path.join(os.path.dirname(__file__), "uploads")
    PDF_DIR: str = os.path.join(os.path.dirname(__file__), "uploads", "reports")
    
    class Config:
        case_sensitive = True

settings = Settings()

os.makedirs(settings.UPLOAD_DIR, exist_ok=True)
os.makedirs(settings.PDF_DIR, exist_ok=True)
