from dataclasses import dataclass
from datetime import datetime
from decimal import Decimal
from enum import StrEnum
from uuid import UUID


class PaymentMethod(StrEnum):
    CASH = "cash"
    GCASH = "gcash"


@dataclass(frozen=True, slots=True, kw_only=True)
class PaymentSummary:
    """The person is either a member or a guest. The time paid is `created_at`."""

    id: UUID
    member_user_id: UUID | None
    guest_id: UUID | None
    package_id: UUID
    package_kind: str
    item_name: str
    amount: Decimal
    currency: str
    method: str
    received_by_user_id: UUID
    created_at: datetime
    cancelled_at: datetime | None


@dataclass(frozen=True, slots=True, kw_only=True)
class NewPayment:
    """`item_name` and `amount` are kept as they were when sold.

    `person_name` is only for the activity log.
    """

    member_user_id: UUID | None
    guest_id: UUID | None
    person_name: str
    package_id: UUID
    item_name: str
    amount: Decimal
    currency: str
    method: PaymentMethod
