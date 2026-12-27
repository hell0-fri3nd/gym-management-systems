from datetime import date
from typing import Literal
from uuid import UUID

from pydantic import BaseModel

from .money import Money, SalesBreakdown
from .query import ReportPeriod


class SalesDay(SalesBreakdown):
    day: date


class StaffSales(BaseModel):
    """What one person received. `name` is None when the person is no longer in the system."""

    user_id: UUID
    name: str | None
    count: int
    total: Money


class SalesReport(BaseModel):
    """`change_percent` compares with the whole day or month before; None when it had no sales."""

    period: ReportPeriod
    starts_on: date
    ends_on: date
    currency: Literal["PHP"] = "PHP"
    summary: SalesBreakdown
    change_percent: int | None
    days: list[SalesDay]
    staff: list[StaffSales]
