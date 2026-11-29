
import os
import uuid
from datetime import datetime, timedelta, timezone

from fastapi import (
    Request,
    APIRouter,
    Depends,
    HTTPException,
    Body,
    UploadFile,
    File,
)
from slowapi import Limiter
from slowapi.util import get_remote_address
from sqlalchemy.orm import Session
from sqlalchemy.exc import IntegrityError

from app.database.connection import SessionLocal
from app.models import User, EmailVerification
from app.schemas import UserCreate, UserResponse
from app.services.security import hash_password
from app.services.dependencies import get_current_user
from app.services.email_verification import (
    generate_verification_token,
    hash_verification_token,
)
from app.services.email_service import send_email

router = APIRouter(prefix="/users", tags=["Users"])
limiter = Limiter(key_func=get_remote_address)

MAX_IMAGE_SIZE = 2 * 1024 * 1024

ALLOWED_TYPES = {
    "image/jpeg": ".jpg",
    "image/png": ".png",
    "image/webp": ".webp",
}

UPLOAD_DIR = os.path.join(
    os.path.dirname(os.path.dirname(os.path.dirname(__file__))),
    "uploads",
    "profile_pictures",
)


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/register")
@limiter.limit("20/hour")
def register_user(
    request: Request,
    user: UserCreate,
    db: Session = Depends(get_db)
):
    existing_user = db.query(User).filter(
        User.email == user.email
    ).first()

    if existing_user:
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    new_user = User(
        name=user.name,
        email=user.email,
        password_hash=hash_password(user.password),
        is_verified=False,
    )

    token = generate_verification_token()

    try:
        db.add(new_user)
        db.flush()

        verification = EmailVerification(
            user_id=new_user.id,
            token_hash=hash_verification_token(token),
            expires_at=datetime.now(timezone.utc) + timedelta(minutes=30),
        )

        db.add(verification)
        db.commit()
        db.refresh(new_user)

    except IntegrityError:
        db.rollback()
        raise HTTPException(
            status_code=400,
            detail="Email already registered"
        )

    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Registration failed. Please try again."
        )

    email_sent = False

    try:
        send_email(
            to_email=new_user.email,
            subject="Verify your Herlytics account",
            body=(
                f"Hello {new_user.name},\n\n"
                "Welcome to Herlytics!\n\n"
                "Your email verification token is:\n\n"
                f"{token}\n\n"
                "Enter this token in Herlytics to verify your email.\n"
                "This token expires in 30 minutes.\n\n"
                "If you did not create this account, you can ignore this email."
            ),
        )
        email_sent = True
    except Exception:
        email_sent = False

    return {
        "message": (
            "Registration successful. Please check your email "
            "for the verification token."
            if email_sent
            else "Registration created, but the verification email could not "
                 "be sent. Please try resending the verification email."
        ),
        "email_sent": email_sent,
        "user": UserResponse.model_validate(new_user).model_dump(),
    }


@router.get("/me", response_model=UserResponse)
def get_my_profile(
    current_user: User = Depends(get_current_user)
):
    return current_user


@router.patch("/me", response_model=UserResponse)
def update_my_profile(
    name: str = Body(..., embed=True),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    name = name.strip()

    if not name:
        raise HTTPException(
            status_code=400,
            detail="Name cannot be empty"
        )

    if len(name) > 100:
        raise HTTPException(
            status_code=400,
            detail="Name cannot exceed 100 characters"
        )

    user = db.query(User).filter(
        User.id == current_user.id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    user.name = name

    try:
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to update profile"
        )

    return user


@router.post("/me/profile-picture")
async def upload_profile_picture(
    file: UploadFile = File(...),
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    if file.content_type not in ALLOWED_TYPES:
        raise HTTPException(
            status_code=400,
            detail="Only JPG, PNG, and WebP images are allowed"
        )

    contents = await file.read(MAX_IMAGE_SIZE + 1)

    if len(contents) > MAX_IMAGE_SIZE:
        raise HTTPException(
            status_code=400,
            detail="Image must be smaller than 2 MB"
        )

    if not contents:
        raise HTTPException(
            status_code=400,
            detail="Uploaded image is empty"
        )

    signatures = {
        "image/jpeg": contents.startswith(b"\xff\xd8\xff"),
        "image/png": contents.startswith(b"\x89PNG\r\n\x1a\n"),
        "image/webp": (
            len(contents) >= 12
            and contents[:4] == b"RIFF"
            and contents[8:12] == b"WEBP"
        ),
    }

    if not signatures.get(file.content_type, False):
        raise HTTPException(
            status_code=400,
            detail="Invalid image file"
        )

    extension = ALLOWED_TYPES[file.content_type]
    filename = f"{uuid.uuid4().hex}{extension}"

    os.makedirs(UPLOAD_DIR, exist_ok=True)

    file_path = os.path.join(UPLOAD_DIR, filename)

    user = db.query(User).filter(
        User.id == current_user.id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    try:
        with open(file_path, "wb") as image_file:
            image_file.write(contents)
    except OSError:
        raise HTTPException(
            status_code=500,
            detail="Failed to save uploaded image"
        )

    old_picture = user.profile_picture
    user.profile_picture = f"/uploads/profile_pictures/{filename}"

    try:
        db.commit()
        db.refresh(user)
    except Exception:
        db.rollback()

        try:
            if os.path.isfile(file_path):
                os.remove(file_path)
        except OSError:
            pass

        raise HTTPException(
            status_code=500,
            detail="Failed to save profile picture"
        )

    if old_picture:
        old_filename = os.path.basename(old_picture)
        old_path = os.path.join(UPLOAD_DIR, old_filename)

        if old_filename and old_filename != filename:
            try:
                if os.path.isfile(old_path):
                    os.remove(old_path)
            except OSError:
                pass

    return {
        "message": "Profile picture updated successfully",
        "profile_picture": user.profile_picture,
    }


@router.delete("/me/profile-picture")
def remove_profile_picture(
    db: Session = Depends(get_db),
    current_user: User = Depends(get_current_user),
):
    user = db.query(User).filter(
        User.id == current_user.id
    ).first()

    if not user:
        raise HTTPException(
            status_code=404,
            detail="User not found"
        )

    if not user.profile_picture:
        return {
            "message": "No profile picture to remove"
        }

    old_picture = user.profile_picture
    user.profile_picture = None

    try:
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to remove profile picture"
        )

    old_filename = os.path.basename(old_picture)
    old_path = os.path.join(UPLOAD_DIR, old_filename)

    if old_filename:
        try:
            if os.path.isfile(old_path):
                os.remove(old_path)
        except OSError:
            pass

    return {
        "message": "Profile picture removed successfully"
    }
