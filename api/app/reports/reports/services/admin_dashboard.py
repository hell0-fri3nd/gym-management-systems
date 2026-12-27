from collections.abc import Collection
from typing import Annotated

from fastapi import Depends

from app.billing.payments import PaymentSummary
from app.core.clock import manila_today
from app.core.security import Role

from ..schemas import AdminDashboard, StaffAccount, WeekSales
from ._day_range import ONE_DAY, DayRange
from ._directories import PaymentsDep, UsersDep
from ._membership_overview import MembershipOverview
from ._package_sales import SalesByPackage
from ._takings import add_up, break_down, change_percent, not_cancelled


class AdminDashboardService:
    """This month: sales, members and accounts. `DashboardService` checks the role."""

    def __init__(
        self,
        payments: PaymentsDep,
        packages: Annotated[SalesByPackage, Depends()],
        users: UsersDep,
        memberships: Annotated[MembershipOverview, Depends()],
    ) -> None:
        self.payments = payments
        self.packages = packages
        self.users = users
        self.memberships = memberships

    async def read(self) -> AdminDashboard:
        month = DayRange.month_of(manila_today())
        last_month = DayRange.month_of(month.starts_on - ONE_DAY)
        payments = await self.payments.list_between(month.starts_at, month.ends_at)
        before = await self.payments.list_between(last_month.starts_at, last_month.ends_at)
        sales, counted = break_down(payments), not_cancelled(payments)
        so_far = month.until(manila_today())
        return AdminDashboard(
            starts_on=so_far.starts_on,
            ends_on=so_far.ends_on,
            sales_total=sales.total,
            sales_change_percent=change_percent(sales.total, add_up(not_cancelled(before)).total),
            cancelled_payments=sales.cancelled,
            **await self.memberships.count(),
            new_members=await self._count_new_members(month),
            renewed_on_time_percent=await self.memberships.renewed_on_time_percent(month),
            package_sales=await self.packages.list_all(counted),
            weekly_sales=[_week_sales(week, counted) for week in so_far.weeks()],
            staff_accounts=await self._list_accounts(),
        )

    async def _count_new_members(self, month: DayRange) -> int:
        members = await self.users.list_with_role(Role.MEMBER, only_active=False)
        return sum(member.created_at in month for member in members)

    async def _list_accounts(self) -> list[StaffAccount]:
        staff = await self.users.list_with_role(Role.STAFF)
        coaches = await self.users.list_with_role(Role.COACH)
        accounts = {person.id: person for person in (*staff, *coaches)}
        return [
            StaffAccount(
                id=person.id,
                name=person.name,
                roles=sorted(person.roles),
                last_seen_at=person.last_seen_at,
            )
            for person in sorted(accounts.values(), key=lambda person: person.name)
        ]


def _week_sales(week: DayRange, payments: Collection[PaymentSummary]) -> WeekSales:
    sold = [payment for payment in payments if payment.created_at in week]
    return WeekSales(starts_on=week.starts_on, ends_on=week.ends_on, total=add_up(sold).total)
