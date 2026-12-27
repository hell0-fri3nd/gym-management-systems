from collections import Counter
from collections.abc import Collection
from typing import Annotated

from fastapi import Depends

from app.attendance.visits import VisitSummary
from app.billing.memberships import MembershipState
from app.core.clock import manila_today
from app.core.security import CurrentUser, Role, require_role

from ..schemas import AttendanceDay, AttendanceReport, BusyHour, ReportQuery
from ._busy_hours import average_by_hour, four_weeks_until
from ._day_range import DayRange, day_of
from ._directories import MembershipsDep, VisitsDep
from ._inactive_members import InactiveMembers
from ._people import is_member


class AttendanceReportService:
    """Check-ins of a day or a month, the busiest hours, and who stopped coming."""

    def __init__(
        self,
        user: CurrentUser,
        visits: VisitsDep,
        memberships: MembershipsDep,
        inactive_members: Annotated[InactiveMembers, Depends()],
    ) -> None:
        self.user = user
        self.visits = visits
        self.memberships = memberships
        self.inactive_members = inactive_members

    async def read(self, query: ReportQuery) -> AttendanceReport:
        """Return the report. Raises `PermissionDeniedError` unless an Admin asks."""
        require_role(self.user, Role.ADMIN)
        days = DayRange.of_query(query)
        visits = await self.visits.list_between(days.starts_at, days.ends_at)
        so_far = days.until(manila_today())
        busy_hours = await self._list_busy_hours(days)
        members = [visit for visit in visits if is_member(visit)]
        return AttendanceReport(
            period=query.period,
            starts_on=days.starts_on,
            ends_on=days.ends_on,
            check_ins=len(visits),
            check_ins_per_day=round(len(visits) / max(len(so_far), 1), 1),
            walk_ins=len(visits) - len(members),
            members_who_came=len({visit.person_id for visit in members}),
            active_members=await self._count_active_members(),
            days=_list_days(so_far, visits),
            busy_hours=busy_hours,
            busiest=max(busy_hours, key=lambda item: item.average_check_ins, default=None),
            inactive_members=await self.inactive_members.list_all(),
        )

    async def _list_busy_hours(self, days: DayRange) -> list[BusyHour]:
        weeks = four_weeks_until(days.ends_on)
        return average_by_hour(await self.visits.list_between(weeks.starts_at, weeks.ends_at))

    async def _count_active_members(self) -> int:
        """Count everyone whose membership is running, expiring ones included."""
        counts = await self.memberships.count_by_state()
        return sum(
            counts.get(state, 0) for state in (MembershipState.ACTIVE, MembershipState.EXPIRING)
        )


def _list_days(days: DayRange, visits: Collection[VisitSummary]) -> list[AttendanceDay]:
    moments = [(visit.checked_in_at, is_member(visit)) for visit in visits]
    check_ins = Counter(day_of(moment) for moment, _ in moments if moment)
    walk_ins = Counter(day_of(moment) for moment, member in moments if moment and not member)
    return [
        AttendanceDay(day=day, check_ins=check_ins[day], walk_ins=walk_ins[day]) for day in days
    ]
