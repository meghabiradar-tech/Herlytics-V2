from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import SessionLocal
from app.models import Cycle
from app.schemas import CycleCreate, CycleUpdate, CycleResponse
from app.services.dependencies import get_current_user

router = APIRouter(prefix="/cycles", tags=["Cycle Tracking"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.post("/", response_model=CycleResponse)
def create_cycle(
    cycle_data: CycleCreate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    # Check duplicate start date
    existing_cycle = db.query(Cycle).filter(
        Cycle.user_id == current_user.id,
        Cycle.period_start == cycle_data.period_start
    ).first()

    if existing_cycle:
        raise HTTPException(
            status_code=400,
            detail="A cycle with this start date already exists"
        )

    # Check for an unfinished cycle
    unfinished_cycle = db.query(Cycle).filter(
        Cycle.user_id == current_user.id,
        Cycle.period_end.is_(None)
    ).first()

    if unfinished_cycle:
        raise HTTPException(
            status_code=400,
            detail="Please log the end date of your current cycle first"
        )

    # Validate end date
    if (
        cycle_data.period_end is not None
        and cycle_data.period_end < cycle_data.period_start
    ):
        raise HTTPException(
            status_code=400,
            detail="Period end date cannot be before start date"
        )

    # Check for overlapping recorded cycles
    existing_cycles = db.query(Cycle).filter(
        Cycle.user_id == current_user.id
    ).all()

    new_start = cycle_data.period_start
    new_end = cycle_data.period_end or new_start

    for existing in existing_cycles:
        existing_end = existing.period_end or existing.period_start

        if new_start <= existing_end and new_end >= existing.period_start:
            raise HTTPException(
                status_code=400,
                detail="This cycle overlaps with an existing cycle"
            )

    new_cycle = Cycle(
        user_id=current_user.id,
        period_start=cycle_data.period_start,
        period_end=cycle_data.period_end
    )

    db.add(new_cycle)

    try:
        db.commit()
        db.refresh(new_cycle)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to save cycle"
        )

    return new_cycle


@router.get("/", response_model=list[CycleResponse])
def get_cycles(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    return db.query(Cycle).filter(
        Cycle.user_id == current_user.id
    ).order_by(Cycle.period_start.desc()).all()


@router.patch("/{cycle_id}", response_model=CycleResponse)
def update_cycle(
    cycle_id: int,
    cycle_data: CycleUpdate,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    cycle = db.query(Cycle).filter(
        Cycle.id == cycle_id,
        Cycle.user_id == current_user.id
    ).first()

    if not cycle:
        raise HTTPException(
            status_code=404,
            detail="Cycle not found"
        )

    if cycle_data.period_end < cycle.period_start:
        raise HTTPException(
            status_code=400,
            detail="Period end date cannot be before start date"
        )

    # Check overlap with other cycles
    other_cycles = db.query(Cycle).filter(
        Cycle.user_id == current_user.id,
        Cycle.id != cycle_id
    ).all()

    for other in other_cycles:
        other_end = other.period_end or other.period_start

        if (
            cycle.period_start <= other_end
            and cycle_data.period_end >= other.period_start
        ):
            raise HTTPException(
                status_code=400,
                detail="This period overlaps with another recorded cycle"
            )

    cycle.period_end = cycle_data.period_end

    try:
        db.commit()
        db.refresh(cycle)
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to update cycle"
        )

    return cycle


@router.delete("/{cycle_id}")
def delete_cycle(
    cycle_id: int,
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    cycle = db.query(Cycle).filter(
        Cycle.id == cycle_id,
        Cycle.user_id == current_user.id
    ).first()

    if not cycle:
        raise HTTPException(
            status_code=404,
            detail="Cycle not found"
        )

    try:
        db.delete(cycle)
        db.commit()
    except Exception:
        db.rollback()
        raise HTTPException(
            status_code=500,
            detail="Failed to delete cycle"
        )

    return {"message": "Cycle deleted successfully"}