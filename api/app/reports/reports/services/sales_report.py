from collections import defaultdict
from collections.abc import Collection
from datetime import date
from decimal import Decimal
from uuid import UUID

from app.billing.payments import PaymentSummary
from app.core.clock import manila_today
from app.core.security import CurrentUser, Role, require_role

from ..schemas import ReportPeriod, ReportQuery, SalesDay, SalesReport, StaffSales
from ._day_range import ONE_DAY, DayRange, day_of
from ._directories import PaymentsDep, UsersDep
from ._takings import add_up, break_down, change_percent, not_cancelled


class SalesReportService:
    """Sales of a day or a month, per day and per person who received them."""

    def __init__(self, user: CurrentUser, payments: PaymentsDep, users: UsersDep) -> None:
        self.user = user
        self.payments = payments
        self.users = users

    async def read(self, query: ReportQuery) -> SalesReport:
        """Return the report. Raises `PermissionDeniedError` unless an Admin asks."""
        require_role(self.user, Role.ADMIN)
        days = DayRange.of_query(query)
        payments = await self.payments.list_between(days.starts_at, days.ends_at)
        summary = break_down(payments)
        before = await self._total_before(days, query.period)
        return SalesReport(
            period=query.period,
            starts_on=days.starts_on,
            ends_on=days.ends_on,
            summary=summary,
            change_percent=change_percent(summary.total, before),
            days=_list_days(days.until(manila_today()), payments),
            staff=await self._list_staff(not_cancelled(payments)),
        )

    async def _total_before(self, days: DayRange, period: ReportPeriod) -> Decimal:
        last_day = days.starts_on - ONE_DAY
        is_month = period is ReportPeriod.MONTH
        before = DayRange.month_of(last_day) if is_month else DayRange(last_day, last_day)
        payments = await self.payments.list_between(before.starts_at, before.ends_at)
        return add_up(not_cancelled(payments)).total

    async def _list_staff(self, payments: Collection[PaymentSummary]) -> list[StaffSales]:
        by_person: defaultdict[UUID, list[PaymentSummary]] = defaultdict(list)
        for payment in payments:
            by_person[payment.received_by_user_id].append(payment)
        people = await self.users.get_many(by_person.keys())
        rows = [
            StaffSales(
                user_id=user_id,
                name=person.name if person else None,
                count=len(received),
                total=add_up(received).total,
            )
            for user_id, received in by_person.items()
            for person in (people.get(user_id),)
        ]
        return sorted(rows, key=lambda row: row.total, reverse=True)


def _list_days(days: DayRange, payments: Collection[PaymentSummary]) -> list[SalesDay]:
    by_day: defaultdict[date, list[PaymentSummary]] = defaultdict(list)
    for payment in payments:
        by_day[day_of(payment.created_at)].append(payment)
    return [SalesDay(day=day, **dict(break_down(by_day[day]))) for day in days]
