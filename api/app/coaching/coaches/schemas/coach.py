from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.coaching.coaching_sessions import CalendarDay


class CoachRead(BaseModel):
    id: UUID
    name: str
    specialty: str | None


class SlotRange(BaseModel):
    """Both days are in Manila time and included."""

    model_config = ConfigDict(extra="forbid")

    from_date: CalendarDay
    to_date: CalendarDay


class SlotRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    starts_at: datetime
    ends_at: datetime
    is_taken: bool
