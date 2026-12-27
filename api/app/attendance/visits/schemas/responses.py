from datetime import date, datetime
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, Field

from app.attendance.visit_events import VisitMethod, VisitState
from app.billing.memberships import MembershipState


class VisitPersonRead(BaseModel):
    type: Literal["member", "guest"]
    id: UUID
    name: str


class VisitMembershipRead(BaseModel):
    state: MembershipState
    ends_on: date


class VisitHandlerRead(BaseModel):
    id: UUID
    name: str


class VisitWarningRead(BaseModel):
    """Someone checked in with this email or account less than 2 hours before."""

    code: Literal["repeat_check_in"] = "repeat_check_in"
    checked_in_at: datetime


class VisitRead(BaseModel):
    """The fields after `checked_out_at` are for Staff: empty when a member reads their own."""

    id: UUID
    state: VisitState
    method: VisitMethod
    name: Annotated[str, Field(description="As typed on the form, or the person's name")]
    requested_at: datetime
    checked_in_at: datetime | None
    checked_out_at: Annotated[datetime | None, Field(description="None on a closed visit")]

    email: str | None = None
    contact_number: str | None = None
    leave_requested_at: datetime | None = None
    person: Annotated[
        VisitPersonRead | None,
        Field(description="None while the name or the number does not match the email"),
    ] = None
    email_owner: Annotated[
        VisitPersonRead | None, Field(description="Whose email it is, while `person` is None")
    ] = None
    number_owner: Annotated[
        VisitPersonRead | None, Field(description="Whose number it is, while `person` is None")
    ] = None
    membership: Annotated[
        VisitMembershipRead | None, Field(description="Of a member whose visit is open")
    ] = None
    payment_id: UUID | None = None
    handled_by: VisitHandlerRead | None = None
    warning: VisitWarningRead | None = None


class VisitSummaryRead(BaseModel):
    """A member's own totals."""

    month_count: int
    previous_month_count: int
    year_count: int
    longest_weekly_streak: Annotated[
        int, Field(description="Weeks in a row, Monday to Sunday, with 3 or more visits")
    ]
