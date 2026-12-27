from datetime import date, datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel

from app.attendance.gym_status import GymStatusRead
from app.billing.memberships import MembershipState


class OwnMembership(BaseModel):
    package_name: str
    starts_on: date
    ends_on: date
    state: MembershipState


class OwnCoachingPack(BaseModel):
    id: UUID
    package_name: str
    coach_name: str | None
    sessions_left: int
    session_count: int


class OwnSession(BaseModel):
    id: UUID
    coach_name: str | None
    starts_at: datetime
    ends_at: datetime
    type: str


class MemberDashboard(BaseModel):
    """The member's own data, with their visits as a guest before joining.

    The gym's status is in words, never a head count.
    """

    view: Literal["member"] = "member"
    today: date
    membership: OwnMembership | None
    visits_this_month: int
    visits_last_month: int
    recent_visits: list[datetime]
    coaching_packs: list[OwnCoachingPack]
    next_session: OwnSession | None
    gym_status: GymStatusRead
