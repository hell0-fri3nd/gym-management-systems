from decimal import ROUND_HALF_UP, Decimal
from typing import Annotated

from pydantic import AfterValidator, BaseModel

CENTAVO = Decimal("0.01")


def to_centavos(amount: Decimal) -> Decimal:
    """Return the amount with two decimals. The tables keep four."""
    return amount.quantize(CENTAVO, ROUND_HALF_UP)


Money = Annotated[Decimal, AfterValidator(to_centavos)]


class Takings(BaseModel):
    """How many payments, and what they add up to in PHP."""

    count: int
    total: Money


class SalesBreakdown(BaseModel):
    """`total` never counts cancelled payments."""

    total: Money
    memberships: Takings
    day_passes: Takings
    coaching: Takings
    cancelled: Takings
