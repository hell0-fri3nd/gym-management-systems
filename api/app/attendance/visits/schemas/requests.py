from datetime import date
from enum import StrEnum
from typing import Annotated, Self
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.attendance.guests import GuestCreate
from app.core.pagination import PageParams


class VisitView(StrEnum):
    WAITING = "waiting"
    DONE_TODAY = "done_today"
    HISTORY = "history"


class VisitListParams(PageParams):
    """`person_id` is a member's or a guest's. The dates are the gym's, both included."""

    view: VisitView = VisitView.HISTORY
    person_id: UUID | None = None
    date_from: date | None = None
    date_to: date | None = None

    @model_validator(mode="after")
    def _check_dates(self) -> Self:
        if self.date_from and self.date_to and self.date_to < self.date_from:
            raise ValueError("The last date must not be before the first")
        return self


class VisitCreate(BaseModel):
    """A member found by name, or a walk-in guest. A guest without a payment waits."""

    model_config = ConfigDict(extra="forbid")

    member_user_id: UUID | None = None
    guest: GuestCreate | None = None
    payment_id: Annotated[UUID | None, Field(description="The day pass just paid")] = None

    @model_validator(mode="after")
    def _check_person(self) -> Self:
        if (self.member_user_id is None) == (self.guest is None):
            raise ValueError("Give a member or a guest, not both")
        return self


class VisitCheckIn(BaseModel):
    model_config = ConfigDict(extra="forbid")

    member_user_id: Annotated[
        UUID | None, Field(description="The member this person turned out to be")
    ] = None
    payment_id: Annotated[UUID | None, Field(description="The day pass just paid")] = None
