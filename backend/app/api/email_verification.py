
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import SessionLocal
from app.models import User, EmailVerification
from app.schemas.email_verification import (
    VerifyEmailRequest,
    ResendVerificationRequest,
)
from app.services.email_verification import (
    generate_verification_token,
    hash_verification_token,
)
from app.services.email_service import send_email
import logging

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/auth", tags=["Email Verification"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def normalize_datetime(value: datetime) -> datetime:
    if value.tzinfo is None:
        value = value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)


@router.post("/verify-email")
def verify_email(
    data: VerifyEmailRequest,
    db: Session = Depends(get_db)
):
    token_hash = hash_verification_token(data.token)

    record = db.query(EmailVerification).filter(
        EmailVerification.token_hash == token_hash,
        EmailVerification.used_at.is_(None)
    ).first()

    if not record:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired verification token"
        )

    now = datetime.now(timezone.utc)

    if normalize_datetime(record.expires_at) <= now:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired verification token"
        )

    user = db.query(User).filter(
        User.id == record.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid verification token"
        )

    user.is_verified = True
    record.used_at = now

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Email verification failed. Please try again."
        )

    return {
        "message": "Email verified successfully. You can now log in."
    }


@router.post("/resend-verification")
def resend_verification(
    data: ResendVerificationRequest,
    db: Session = Depends(get_db)
):
    response = {
        "message": (
            "If the account exists and is unverified, "
            "a verification request has been processed."
        )
    }

    user = db.query(User).filter(
        User.email == data.email
    ).first()

    if not user or user.is_verified:
        return response

    now = datetime.now(timezone.utc)

    previous_tokens = db.query(EmailVerification).filter(
        EmailVerification.user_id == user.id,
        EmailVerification.used_at.is_(None)
    ).all()

    for previous_token in previous_tokens:
        previous_token.used_at = now

    token = generate_verification_token()

    record = EmailVerification(
        user_id=user.id,
        token_hash=hash_verification_token(token),
        expires_at=now + timedelta(minutes=30)
    )

    db.add(record)

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to resend verification. Please try again."
        )

    try:
        send_email(
            to_email=user.email,
            subject="Verify your Herlytics account",
            body=(
                f"Hello {user.name},\n\n"
                "Here is your new Herlytics email verification token:\n\n"
                f"{token}\n\n"
                "Enter this token in Herlytics to verify your email.\n"
                "This token expires in 30 minutes.\n\n"
                "If you did not request this, you can ignore this email."
            ),
        )
    except Exception:
       logger.exception("Verification email delivery failed")

       record.used_at = datetime.now(timezone.utc)
       try:
           db.commit()
       except Exception:
           db.rollback()

    return response
