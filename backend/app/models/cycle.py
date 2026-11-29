from sqlalchemy import Column, Integer, Date, ForeignKey, CheckConstraint
from sqlalchemy.orm import relationship
from app.database.connection import Base


class Cycle(Base):
    __tablename__ = "cycles"

    __table_args__ = (
        CheckConstraint(
            "period_end IS NULL OR period_end >= period_start",
            name="check_period_dates"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    period_start = Column(Date, nullable=False)
    period_end = Column(Date, nullable=True)

    user = relationship("User", backref="cycles")