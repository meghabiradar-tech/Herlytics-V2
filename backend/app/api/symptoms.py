from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import SessionLocal
from app.models import Symptom
from app.schemas import SymptomCreate, SymptomResponse
from app.services.dependencies import get_current_user

router = APIRouter(prefix="/symptoms", tags=["Symptom Tracking"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/", response_model=SymptomResponse)
def create_symptom(
    symptom_data: SymptomCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    new_symptom = Symptom(
        user_id=current_user.id,
        symptom_name=symptom_data.symptom_name,
        severity=symptom_data.severity,
        recorded_date=symptom_data.recorded_date
    )

    db.add(new_symptom)

    try:
        db.commit()
        db.refresh(new_symptom)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to save symptom record"
        )

    return new_symptom


@router.get("/", response_model=list[SymptomResponse])
def get_symptoms(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return db.query(Symptom).filter(
        Symptom.user_id == current_user.id
    ).order_by(Symptom.recorded_date.desc()).all()