from dataclasses import dataclass
from datetime import date
from decimal import Decimal
from uuid import UUID

from app.billing.payments import PaymentMethod


@dataclass(frozen=True, slots=True, kw_only=True)
class Sale:
    """One package for one member or one guest.

    `starts_on` only matters for a membership, and `coach_user_id` only for coaching.
    """

    package_id: UUID
    method: PaymentMethod
    member_user_id: UUID | None = None
    guest_id: UUID | None = None
    starts_on: date | None = None
    coach_user_id: UUID | None = None


@dataclass(frozen=True, slots=True, kw_only=True)
class SaleResult:
    """`membership_id` and `ends_on`, or `coaching_pack_id`, say what the payment bought."""

    payment_id: UUID
    amount: Decimal
    currency: str
    membership_id: UUID | None = None
    ends_on: date | None = None
    coaching_pack_id: UUID | None = None
