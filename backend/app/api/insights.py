import logging

from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database.connection import SessionLocal
from app.models import Cycle
from app.services.dependencies import get_current_user
from app.predictions.cycle_engine import calculate_cycle_insights

logger = logging.getLogger(__name__)

router = APIRouter(prefix="/insights", tags=["Cycle Insights"])


def get_db():
    db = SessionLocal()
    try:
        yield db
    finally:
        db.close()


@router.get("/cycle")
def get_cycle_insights(
    db: Session = Depends(get_db),
    current_user=Depends(get_current_user)
):
    cycles = db.query(Cycle).filter(
        Cycle.user_id == current_user.id
    ).order_by(Cycle.period_start.asc()).all()

    period_starts = [cycle.period_start for cycle in cycles]

    try:
        return calculate_cycle_insights(period_starts)

    except Exception:
        logger.exception("Failed to calculate cycle insights")
        raise HTTPException(
            status_code=500,
            detail="Unable to calculate insights at this time."
        )