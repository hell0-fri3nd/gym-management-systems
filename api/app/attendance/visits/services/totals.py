from collections import Counter
from collections.abc import Iterable
from datetime import date, timedelta
from itertools import pairwise

from app.attendance.guests import GuestDirectoryDep
from app.attendance.visit_events import VisitReader
from app.core.clock import MANILA, manila_today
from app.core.database import SessionDep
from app.core.security import CurrentUser, Role, require_role

from ..schemas import VisitSummaryRead

STREAK_VISITS = 3


class VisitTotalsService:
    """A member's own totals and streak, with visits from before they joined."""

    def __init__(self, session: SessionDep, user: CurrentUser, guests: GuestDirectoryDep) -> None:
        self.session = session
        self.user = user
        self.guests = guests

    async def read(self) -> VisitSummaryRead:
        """Return the visits this month, last month and this year, and the longest streak."""
        require_role(self.user, Role.MEMBER)
        guests = await self.guests.list_for_members([self.user.id])
        visits = await VisitReader(self.session).list_for_people(
            {self.user.id, *(guest.id for guest in guests)}
        )
        days = [
            visit.checked_in_at.astimezone(MANILA).date() for visit in visits if visit.checked_in_at
        ]
        today = manila_today()
        last_month = today.replace(day=1) - timedelta(days=1)
        months = Counter((day.year, day.month) for day in days)
        return VisitSummaryRead(
            month_count=months[today.year, today.month],
            previous_month_count=months[last_month.year, last_month.month],
            year_count=sum(day.year == today.year for day in days),
            longest_weekly_streak=count_longest_streak(days),
        )


def count_longest_streak(days: Iterable[date]) -> int:
    """Return the most weeks in a row, Monday to Sunday, with 3 or more visits."""
    visits_by_week = Counter(day - timedelta(days=day.weekday()) for day in days)
    weeks = sorted(week for week, count in visits_by_week.items() if count >= STREAK_VISITS)
    longest = current = 1 if weeks else 0
    for previous, week in pairwise(weeks):
        current = current + 1 if week - previous == timedelta(weeks=1) else 1
        longest = max(longest, current)
    return longest
