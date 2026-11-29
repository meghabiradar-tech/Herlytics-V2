
from sqlalchemy import Column, Integer, String, Date, ForeignKey, CheckConstraint
from sqlalchemy.orm import relationship

from app.database.connection import Base


class Symptom(Base):
    __tablename__ = "symptoms"

    __table_args__ = (
        CheckConstraint(
            "severity IN ('Mild', 'Moderate', 'Severe')",
            name="check_symptom_severity"
        ),
        CheckConstraint(
            "symptom_name IN ('Cramps', 'Headache', 'Fatigue', "
            "'Bloating', 'Nausea', 'Mood Changes')",
            name="check_symptom_name"
        ),
    )

    id = Column(Integer, primary_key=True, index=True)

    user_id = Column(
        Integer,
        ForeignKey("users.id"),
        nullable=False
    )

    symptom_name = Column(String(100), nullable=False)
    severity = Column(String(20), nullable=False)
    recorded_date = Column(Date, nullable=False)

    user = relationship("User", backref="symptoms")
