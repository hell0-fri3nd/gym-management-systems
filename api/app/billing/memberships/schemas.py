from datetime import date, datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel

from app.core.pagination import PageParams

from .values import MembershipState


class MembershipListParams(PageParams):
    sort: Literal["starts_on", "-starts_on"] = "-starts_on"


class RenewalListParams(PageParams):
    """Without `status`, both the expiring and the expired."""

    sort: Literal["ends_on", "-ends_on"] = "ends_on"
    status: Literal["expiring", "expired"] | None = None


class MembershipRead(BaseModel):
    """`status` is empty when the membership was cancelled."""

    id: UUID
    package_id: UUID
    package_name: str
    payment_id: UUID
    starts_on: date
    ends_on: date
    status: MembershipState | None
    cancelled_at: datetime | None


class RenewalRead(BaseModel):
    """A member to renew. The name and contact are empty when the account no longer exists."""

    membership_id: UUID
    member_user_id: UUID
    member_name: str | None
    contact_number: str | None
    email: str | None
    account_number: str | None
    package_id: UUID
    package_name: str
    ends_on: date
    status: MembershipState
