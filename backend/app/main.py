
import os

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from slowapi import Limiter
from slowapi.util import get_remote_address
from slowapi.middleware import SlowAPIMiddleware
from slowapi.errors import RateLimitExceeded
from slowapi import _rate_limit_exceeded_handler

from app.api.users import router as users_router
from app.api.auth import router as auth_router
from app.api.cycles import router as cycles_router
from app.api.symptoms import router as symptoms_router
from app.api.insights import router as insights_router
from app.api.password_reset import router as password_reset_router
from app.api.email_verification import router as email_verification_router
from app.api.her_ai import router as her_ai_router
from app.database.connection import engine, Base
from app.models import User, Cycle, Symptom, PasswordReset, EmailVerification


limiter = Limiter(key_func=get_remote_address)

app = FastAPI(
    title="Herlytics API",
    description="Menstrual Health and Wellness Platform",
    version="1.0.0"
)
Base.metadata.create_all(bind=engine)


# Profile picture uploads directory
UPLOAD_DIR = os.path.join(
    os.path.dirname(os.path.dirname(__file__)),
    "uploads"
)

os.makedirs(UPLOAD_DIR, exist_ok=True)

# Serve uploaded files
app.mount(
    "/uploads",
    StaticFiles(directory=UPLOAD_DIR),
    name="uploads"
)


# Rate limiting configuration
app.state.limiter = limiter

app.add_exception_handler(
    RateLimitExceeded,
    _rate_limit_exceeded_handler
)


# CORS configuration
allowed_origins = [
    "http://localhost:5173",
    "http://localhost:5174",
    "http://127.0.0.1:5173",
    "http://127.0.0.1:5174",
    "https://herlytics-v2.vercel.app",
]

# Add production frontend URL from environment variable
frontend_url = os.getenv("FRONTEND_URL", "")

if frontend_url:
    allowed_origins.extend(
        origin.strip().rstrip("/")
        for origin in frontend_url.split(",")
        if origin.strip()
    )

app.add_middleware(
    CORSMiddleware,
    allow_origins=allowed_origins,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(users_router)
app.include_router(auth_router)
app.include_router(cycles_router)
app.include_router(symptoms_router)
app.include_router(insights_router)
app.include_router(password_reset_router)
app.include_router(email_verification_router)
app.include_router(her_ai_router)


# Root endpoint
@app.get("/")
def home():
    return {
        "message": "Welcome to Herlytics API",
        "status": "Running"
    }


# Health check endpoint
@app.get("/health")
def health_check():
    return {"status": "healthy"}
