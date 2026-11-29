
from datetime import datetime, timedelta, timezone

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from sqlalchemy.exc import SQLAlchemyError

from app.database.connection import SessionLocal
from app.models import User, PasswordReset
from app.schemas.password_reset import (
    ForgotPasswordRequest,
    ResetPasswordRequest,
)
from app.services.password_reset import (
    generate_reset_token,
    hash_reset_token,
)
from app.services.security import hash_password
from app.services.email_service import send_email


router = APIRouter(prefix="/auth", tags=["Password Reset"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


def normalize_datetime(value: datetime) -> datetime:
    """Ensure database datetimes are timezone-aware (UTC)."""
    if value.tzinfo is None:
        return value.replace(tzinfo=timezone.utc)

    return value.astimezone(timezone.utc)


@router.post("/forgot-password")
def forgot_password(
    data: ForgotPasswordRequest,
    db: Session = Depends(get_db)
):
    response = {
        "message": "If the account exists, a reset email will be sent."
    }

    user = db.query(User).filter(User.email == data.email).first()

    if not user:
        return response

    token = generate_reset_token()
    now = datetime.now(timezone.utc)

    previous_tokens = db.query(PasswordReset).filter(
        PasswordReset.user_id == user.id,
        PasswordReset.used_at.is_(None)
    ).all()

    for record in previous_tokens:
        record.used_at = now

    reset_record = PasswordReset(
        user_id=user.id,
        token_hash=hash_reset_token(token),
        expires_at=now + timedelta(minutes=15)
    )

    db.add(reset_record)

    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to process password reset request"
        )

    try:
        send_email(
            to_email=user.email,
            subject="Reset your Herlytics password",
            body=(
                f"Hello {user.name},\n\n"
                "We received a request to reset your Herlytics password.\n\n"
                "Your password reset token is:\n\n"
                f"{token}\n\n"
                "Enter this token in Herlytics to reset your password.\n"
                "This token expires in 15 minutes and can only be used once.\n\n"
                "If you did not request this, you can ignore this email."
            ),
        )
    except Exception:
        reset_record.used_at = datetime.now(timezone.utc)
        try:
            db.commit()
        except SQLAlchemyError:
            db.rollback()

    return response


@router.post("/reset-password")
def reset_password(
    data: ResetPasswordRequest,
    db: Session = Depends(get_db)
):
    token_hash = hash_reset_token(data.token)

    reset_record = db.query(PasswordReset).filter(
        PasswordReset.token_hash == token_hash,
        PasswordReset.used_at.is_(None)
    ).first()

    if not reset_record:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset token"
        )

    now = datetime.now(timezone.utc)

    if normalize_datetime(reset_record.expires_at) <= now:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset token"
        )

    user = db.query(User).filter(
        User.id == reset_record.user_id
    ).first()

    if not user:
        raise HTTPException(
            status_code=400,
            detail="Invalid or expired reset token"
        )

    user.password_hash = hash_password(data.new_password)
    reset_record.used_at = now

    other_tokens = db.query(PasswordReset).filter(
        PasswordReset.user_id == user.id,
        PasswordReset.used_at.is_(None),
        PasswordReset.id != reset_record.id
    ).all()

    for record in other_tokens:
        record.used_at = now

    try:
        db.commit()
    except SQLAlchemyError:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to reset password"
        )

    return {
        "message": "Password reset successful. You can now log in."
    }
