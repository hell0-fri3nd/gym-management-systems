from dataclasses import dataclass
from decimal import Decimal
from enum import StrEnum
from uuid import UUID


class PackageKind(StrEnum):
    DAY_PASS = "day_pass"
    MEMBERSHIP = "membership"
    COACHING = "coaching"


@dataclass(frozen=True, slots=True, kw_only=True)
class PackageSummary:
    """`length` is in sessions for coaching, and in days for the others."""

    id: UUID
    name: str
    kind: str
    length: int
    price: Decimal
    currency: str
    is_on_sale: bool
