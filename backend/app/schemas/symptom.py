
from datetime import date

from pydantic import BaseModel, ConfigDict, field_validator


class SymptomCreate(BaseModel):
    symptom_name: str
    severity: str
    recorded_date: date

    @field_validator("symptom_name", "severity", mode="before")
    @classmethod
    def normalize_strings(cls, value):
        if isinstance(value, str):
            return value.strip()
        return value

    @field_validator("symptom_name")
    @classmethod
    def validate_symptom_name(cls, value):
        allowed_symptoms = [
            "Cramps",
            "Headache",
            "Fatigue",
            "Bloating",
            "Nausea",
            "Mood Changes"
        ]

        if value not in allowed_symptoms:
            raise ValueError("Invalid symptom name")

        return value

    @field_validator("severity")
    @classmethod
    def validate_severity(cls, value):
        allowed_severities = ["Mild", "Moderate", "Severe"]

        if value not in allowed_severities:
            raise ValueError("Invalid severity level")

        return value


class SymptomResponse(BaseModel):
    id: int
    user_id: int
    symptom_name: str
    severity: str
    recorded_date: date

    model_config = ConfigDict(from_attributes=True)
