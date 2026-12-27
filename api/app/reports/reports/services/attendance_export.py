from collections.abc import Mapping
from datetime import datetime
from uuid import UUID

from app.attendance.visits import VisitSummary
from app.core.clock import MANILA
from app.core.security import CurrentUser, Role, require_role

from ..schemas import ReportQuery
from ._csv import to_csv
from ._day_range import DayRange
from ._directories import UsersDep, VisitsDep
from ._people import is_member

HEADER = ("Date", "Check-in", "Check-out", "Name", "Person", "Method", "Handled by")


class AttendanceExportService:
    """Every visit of a day or a month as CSV. Contact numbers are left out."""

    def __init__(self, user: CurrentUser, visits: VisitsDep, users: UsersDep) -> None:
        self.user = user
        self.visits = visits
        self.users = users

    async def export(self, query: ReportQuery) -> bytes:
        """Return the CSV. Raises `PermissionDeniedError` unless an Admin asks."""
        require_role(self.user, Role.ADMIN)
        days = DayRange.of_query(query)
        visits = await self.visits.list_between(days.starts_at, days.ends_at)
        people = await self.users.get_many(
            {visit.handled_by_user_id for visit in visits if visit.handled_by_user_id}
        )
        names = {person_id: person.name for person_id, person in people.items()}
        checked_in = sorted(
            (visit for visit in visits if visit.checked_in_at),
            key=lambda visit: visit.checked_in_at or days.starts_at,
        )
        return to_csv(HEADER, (_to_row(visit, names) for visit in checked_in))


def _to_row(visit: VisitSummary, names: Mapping[UUID, str]) -> tuple[str, ...]:
    handled_by = visit.handled_by_user_id
    return (
        _at_gym(visit.checked_in_at, "%Y-%m-%d"),
        _at_gym(visit.checked_in_at, "%H:%M"),
        _at_gym(visit.checked_out_at, "%H:%M"),
        visit.name,
        "member" if is_member(visit) else "guest",
        visit.method,
        names.get(handled_by, "") if handled_by else "",
    )


def _at_gym(moment: datetime | None, pattern: str) -> str:
    return moment.astimezone(MANILA).strftime(pattern) if moment else ""
