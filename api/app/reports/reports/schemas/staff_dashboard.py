from datetime import date
from typing import Literal
from uuid import UUID

from pydantic import BaseModel

from app.attendance.gym_status import GymStatusRead
from app.billing.memberships import MembershipState

from .money import SalesBreakdown


class RenewalRead(BaseModel):
    member_id: UUID
    name: str
    contact_number: str
    package_name: str
    ends_on: date
    state: MembershipState


class StaffDashboard(BaseModel):
    """Today. `sales` holds only the payments this person received.

    Running members are the active and the expiring ones; their change is since the last day of
    last month.
    """

    view: Literal["staff"] = "staff"
    today: date
    currency: Literal["PHP"] = "PHP"
    checked_in_today: int
    checked_in_recently: int
    running_members: int
    running_members_change: int
    active_members: int
    expiring_members: int
    expired_members: int
    sales: SalesBreakdown
    renewals: list[RenewalRead]
    gym_status: GymStatusRead
