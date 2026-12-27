from datetime import datetime
from fastapi import APIRouter, Depends, HTTPException, status
from sqlalchemy.orm import Session
from sqlalchemy import or_, and_, desc
from typing import List

from backend.database import get_db
from backend.models.user import User
from backend.models.message import Message
from backend.schemas.message import MessageCreate, AppointmentCreate, MessageResponse, ContactResponse
from backend.api.deps import get_current_user

router = APIRouter(prefix="/messages", tags=["Doctor-Patient Messaging"])

@router.get("/contacts", response_model=List[ContactResponse])
def get_contacts(
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """
    Get list of contacts available for chat based on current user role.
    - Patient sees registered Doctors.
    - Doctor sees Patients who messaged them or all Patients.
    """
    if current_user.role == "patient":
        contacts = db.query(User).filter(User.role == "doctor", User.id != current_user.id).all()
    else:
        # Doctor or Admin: get all patients or users who interacted
        contacts = db.query(User).filter(User.id != current_user.id).all()

    result = []
    for c in contacts:
        # Fetch last message between current_user and contact c
        last_msg = db.query(Message).filter(
            or_(
                and_(Message.sender_id == current_user.id, Message.receiver_id == c.id),
                and_(Message.sender_id == c.id, Message.receiver_id == current_user.id)
            )
        ).order_by(desc(Message.created_at)).first()

        # Count unread messages sent by contact c to current_user
        unread_count = db.query(Message).filter(
            Message.sender_id == c.id,
            Message.receiver_id == current_user.id,
            Message.is_read == False
        ).count()

        result.append(ContactResponse(
            user_id=c.id,
            full_name=c.full_name,
            email=c.email,
            role=c.role,
            specialization=c.specialization,
            hospital_affiliation=c.hospital_affiliation,
            profile_picture=c.profile_picture,
            unread_count=unread_count,
            last_message=last_msg.content if last_msg else None,
            last_message_time=last_msg.created_at if last_msg else None
        ))

    # Sort contacts by last_message_time descending, placing contacts with messages first
    result.sort(
        key=lambda x: (x.last_message_time is not None, x.last_message_time or datetime.min),
        reverse=True,
    )
    return result

@router.get("/thread/{other_user_id}", response_model=List[MessageResponse])
def get_message_thread(
    other_user_id: int,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Fetch all messages between current_user and other_user_id, marking unread messages as read."""
    # Verify other_user exists
    other_user = db.query(User).filter(User.id == other_user_id).first()
    if not other_user:
        raise HTTPException(status_code=404, detail="User not found.")

    # Mark incoming unread messages as read
    db.query(Message).filter(
        Message.sender_id == other_user_id,
        Message.receiver_id == current_user.id,
        Message.is_read == False
    ).update({"is_read": True})
    db.commit()

    # Fetch conversation history
    messages = db.query(Message).filter(
        or_(
            and_(Message.sender_id == current_user.id, Message.receiver_id == other_user_id),
            and_(Message.sender_id == other_user_id, Message.receiver_id == current_user.id)
        )
    ).order_by(Message.created_at.asc()).all()

    return messages

@router.post("/send", response_model=MessageResponse)
def send_message(
    msg_in: MessageCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Send a direct message to a doctor or patient."""
    receiver = db.query(User).filter(User.id == msg_in.receiver_id).first()
    if not receiver:
        raise HTTPException(status_code=404, detail="Recipient user not found.")

    if receiver.id == current_user.id:
        raise HTTPException(status_code=400, detail="Cannot send message to yourself.")

    new_msg = Message(
        sender_id=current_user.id,
        receiver_id=receiver.id,
        content=msg_in.content,
        is_read=False
    )
    db.add(new_msg)
    db.commit()
    db.refresh(new_msg)
    return new_msg

@router.post("/request-appointment", response_model=MessageResponse)
def request_appointment(
    app_in: AppointmentCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db)
):
    """Submit a formal appointment consultation booking to a doctor."""
    doctor = db.query(User).filter(User.id == app_in.doctor_id, User.role == "doctor").first()
    if not doctor:
        raise HTTPException(status_code=404, detail="Doctor not found.")

    content = (
        f"📅 FORMAL CONSULTATION APPOINTMENT REQUEST\n"
        f"Patient Name: {current_user.full_name}\n"
        f"Requested Date: {app_in.preferred_date}\n"
        f"Preferred Time Slot: {app_in.preferred_time}\n"
        f"Clinical Reason: {app_in.reason}"
    )

    new_msg = Message(
        sender_id=current_user.id,
        receiver_id=doctor.id,
        content=content,
        is_read=False
    )
    db.add(new_msg)
    db.commit()
    db.refresh(new_msg)
    return new_msg
