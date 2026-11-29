import os
import secrets

from slowapi import Limiter
from slowapi.util import get_remote_address

from fastapi import Request, APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session
from pydantic import BaseModel

from google.auth.transport import requests as google_requests
from google.oauth2 import id_token

from app.database.connection import SessionLocal
from app.models import User
from app.schemas.auth import LoginRequest, TokenResponse
from app.services.security import verify_password, hash_password
from app.services.auth import create_access_token


router = APIRouter(prefix="/auth", tags=["Authentication"])
limiter = Limiter(key_func=get_remote_address)


class GoogleLoginRequest(BaseModel):
    credential: str


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/login", response_model=TokenResponse)
@limiter.limit("5/minute")
def login(
    request: Request,
    user_data: LoginRequest,
    db: Session = Depends(get_db)
):
    user = db.query(User).filter(
        User.email == user_data.email
    ).first()

    if not user or not verify_password(
        user_data.password, user.password_hash
    ):
        raise HTTPException(
            status_code=401,
            detail="Invalid email or password"
        )

    if not user.is_verified:
        raise HTTPException(
            status_code=403,
            detail="Please verify your email before logging in."
        )

    token = create_access_token({"sub": str(user.id)})

    return {
        "access_token": token,
        "token_type": "bearer"
    }


@router.post("/google", response_model=TokenResponse)
@limiter.limit("5/minute")
def google_login(
    request: Request,
    google_data: GoogleLoginRequest,
    db: Session = Depends(get_db)
):
    client_id = os.getenv("GOOGLE_CLIENT_ID")

    if not client_id:
        raise HTTPException(
            status_code=500,
            detail="Google login is not configured on the server."
        )

    # Verify Google's ID token
    try:
        claims = id_token.verify_oauth2_token(
            google_data.credential,
            google_requests.Request(),
            client_id
        )
    except Exception:
        raise HTTPException(
            status_code=401,
            detail="Invalid Google authentication credential."
        )

    # Validate verified email
    email = claims.get("email")
    email_verified = claims.get("email_verified")

    if not email or email_verified is not True:
        raise HTTPException(
            status_code=401,
            detail="Google account email is not verified."
        )

    email = email.strip().lower()
    name = (claims.get("name") or email.split("@")[0]).strip()

    if not name:
        name = email.split("@")[0]

    # Find existing account
    user = db.query(User).filter(
        User.email == email
    ).first()

    try:
        if user:
            # Google has verified ownership of this email
            if not user.is_verified:
                user.is_verified = True
                db.commit()
                db.refresh(user)

        else:
            # Create a Google-authenticated account
            random_password = secrets.token_urlsafe(32)

            user = User(
                name=name,
                email=email,
                password_hash=hash_password(random_password),
                is_verified=True
            )

            db.add(user)
            db.commit()
            db.refresh(user)

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Unable to complete Google login."
        )

    # Issue Herlytics JWT
    token = create_access_token({"sub": str(user.id)})

    return {
        "access_token": token,
        "token_type": "bearer"
    }