from datetime import date, datetime
from typing import Literal
from uuid import UUID

from pydantic import BaseModel

from .money import Money, Takings


class PackageSales(BaseModel):
    """`price` is today's. `total` is what was paid."""

    package_id: UUID
    name: str
    price: Money | None
    sold: int
    total: Money


class WeekSales(BaseModel):
    starts_on: date
    ends_on: date
    total: Money


class StaffAccount(BaseModel):
    """`last_seen_at` says when they last used the app, not that they are signed in now."""

    id: UUID
    name: str
    roles: list[str]
    last_seen_at: datetime | None


class AdminDashboard(BaseModel):
    """This month so far.

    `sales_change_percent` is None when last month had no sales. Running members are the active
    and the expiring ones; their change is since the last day of last month.
    `renewed_on_time_percent` is None while no membership has ended this month. A renewal is on
    time when the next membership starts the day after the old one ends.
    """

    view: Literal["admin"] = "admin"
    starts_on: date
    ends_on: date
    currency: Literal["PHP"] = "PHP"
    sales_total: Money
    sales_change_percent: int | None
    cancelled_payments: Takings
    running_members: int
    running_members_change: int
    active_members: int
    expiring_members: int
    expired_members: int
    new_members: int
    renewed_on_time_percent: int | None
    package_sales: list[PackageSales]
    weekly_sales: list[WeekSales]
    staff_accounts: list[StaffAccount]
