from dataclasses import dataclass
from datetime import date, timedelta
from enum import StrEnum
from uuid import UUID

EXPIRING_WINDOW = timedelta(days=7)


class MembershipState(StrEnum):
    ACTIVE = "active"
    EXPIRING = "expiring"
    EXPIRED = "expired"

    @classmethod
    def on(cls, day: date, ends_on: date) -> "MembershipState":
        """Return the state, on a day, of a membership that ends on `ends_on`."""
        if ends_on < day:
            return cls.EXPIRED
        return cls.EXPIRING if ends_on - day <= EXPIRING_WINDOW else cls.ACTIVE


@dataclass(frozen=True, slots=True, kw_only=True)
class MembershipSummary:
    id: UUID
    member_user_id: UUID
    package_id: UUID
    package_name: str
    starts_on: date
    ends_on: date
    state: MembershipState


@dataclass(frozen=True, slots=True, kw_only=True)
class MembershipPeriod:
    starts_on: date
    ends_on: date
    is_renewal: bool


@dataclass(frozen=True, slots=True, kw_only=True)
class NewMembership:
    member_user_id: UUID
    package_id: UUID
    payment_id: UUID
    period: MembershipPeriod
