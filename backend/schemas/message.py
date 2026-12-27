from pydantic import BaseModel, Field
from typing import Optional, List
from datetime import datetime

class MessageCreate(BaseModel):
    receiver_id: int
    content: str = Field(..., min_length=1, max_length=2000)

class AppointmentCreate(BaseModel):
    doctor_id: int
    preferred_date: str
    preferred_time: str
    reason: str

class MessageResponse(BaseModel):
    id: int
    sender_id: int
    receiver_id: int
    content: str
    is_read: bool
    created_at: datetime

    class Config:
        from_attributes = True

class ContactResponse(BaseModel):
    user_id: int
    full_name: str
    email: str
    role: str
    specialization: Optional[str] = None
    hospital_affiliation: Optional[str] = None
    profile_picture: Optional[str] = None
    unread_count: int = 0
    last_message: Optional[str] = None
    last_message_time: Optional[datetime] = None
