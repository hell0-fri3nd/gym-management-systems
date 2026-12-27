from datetime import date, datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel

from app.billing.memberships import MembershipState
from app.coaching.coaching_sessions import SessionStatus


class ClientRead(BaseModel):
    """All a coach may see of a client. `membership_state` is None without any membership."""

    member_id: UUID
    name: str
    membership_state: MembershipState | None
    sessions_left: int
    session_count: int
    last_session_at: datetime | None


class CoachSessionRead(BaseModel):
    """`membership_state` is None without a membership, or when the client has another coach now."""

    id: UUID
    member_id: UUID
    member_name: str | None
    starts_at: datetime
    ends_at: datetime
    type: str
    status: SessionStatus
    membership_state: MembershipState | None


class CoachScheduleRead(BaseModel):
    """Without cancelled sessions. Weeks run Monday to Sunday, and last week counts whole.

    `next_session` looks no further than the end of next week.
    """

    sessions_today: int
    sessions_done_today: int
    sessions_this_week: int
    sessions_last_week: int
    next_session: CoachSessionRead | None
    today: list[CoachSessionRead]


class FreeTime(BaseModel):
    starts_at: datetime
    ends_at: datetime


class CoachDashboard(BaseModel):
    """Clients with sessions left, and the open times still ahead today."""

    view: Literal["coach"] = "coach"
    today: date
    schedule: CoachScheduleRead
    active_clients: int
    new_clients: int
    clients: list[ClientRead]
    free_times: list[FreeTime]
