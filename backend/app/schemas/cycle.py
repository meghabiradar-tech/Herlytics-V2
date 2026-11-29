
from datetime import date
from typing import Optional

from pydantic import BaseModel, ConfigDict, model_validator


class CycleCreate(BaseModel):
    period_start: date
    period_end: Optional[date] = None

    @model_validator(mode="after")
    def validate_dates(self):
        if self.period_end and self.period_end < self.period_start:
            raise ValueError("Period end date cannot be before start date")
        return self


class CycleUpdate(BaseModel):
    period_end: date


class CycleResponse(BaseModel):
    id: int
    user_id: int
    period_start: date
    period_end: Optional[date] = None

    model_config = ConfigDict(from_attributes=True)
