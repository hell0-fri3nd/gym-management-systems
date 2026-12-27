from datetime import date, datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, Field

from app.core.pagination import PageParams

from .values import SessionStatus

# Bounded, so that turning a day into a time in UTC can never overflow
CalendarDay = Annotated[date, Field(ge=date(2000, 1, 1), le=date(2100, 1, 1))]


class SessionFilters(PageParams):
    """Both days are in Manila time and included. A filter only narrows what the user may see."""

    member_user_id: UUID | None = None
    from_date: CalendarDay | None = None
    to_date: CalendarDay | None = None
    status: SessionStatus | None = None
    sort: Literal["starts_at", "-starts_at"] = "-starts_at"


class SessionRead(BaseModel):
    id: UUID
    coaching_pack_id: UUID
    coach_user_id: UUID
    coach_name: str | None
    member_user_id: UUID | None
    member_name: str | None
    starts_at: datetime
    ends_at: datetime
    type: str
    status: SessionStatus
    cancelled_at: datetime | None
    is_returned: bool | None
    created_at: datetime
