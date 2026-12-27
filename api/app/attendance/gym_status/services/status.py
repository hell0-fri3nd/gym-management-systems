from datetime import date, timedelta

from app.attendance.opening_hours import DayHours, OpeningHoursDirectory
from app.attendance.visit_events import VisitReader
from app.core.clock import at_manila, manila_now, manila_today
from app.core.database import SessionDep

from ..schemas import GymStatusRead
from .peak_hours import (
    LAST_DAY,
    WEEKS,
    HourlyAverages,
    average_presence,
    describe_last_day,
    describe_now,
    describe_weekday,
)

# The weeks before today no longer change, and anyone may ask often: read them once a day
_averages_by_day: dict[date, HourlyAverages] = {}


class GymStatusService:
    """Whether the gym is open and how busy it is, for anyone. Never says how many people."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session
        self.opening_hours = OpeningHoursDirectory(session)
        self.visits = VisitReader(session)

    async def read(self) -> GymStatusRead:
        """Return today's hours, how busy it is, its last 24 hours and each weekday's peak hours."""
        now = manila_now()
        today = await self.opening_hours.for_day(now.date())
        is_open = _is_open(today)
        averages = await self._read_averages()
        week = await self.opening_hours.for_week()
        visits = await self.visits.list_recent()
        # A visit ends the day it starts, so none from an earlier day reaches these hours
        first_day = at_manila((now - LAST_DAY).date())
        last_day = await self.visits.list_between(first_day, now)
        present = sum(visit.is_present for visit in visits)
        return GymStatusRead(
            is_open=is_open,
            opening_time=today.opening_time if today else None,
            closing_time=today.closing_time if today else None,
            busyness=describe_now(present, averages) if is_open else None,
            peak_hours=[
                describe_weekday(weekday, week.get(weekday), averages) for weekday in range(1, 8)
            ],
            last_24_hours=describe_last_day(last_day, averages, now),
        )

    async def _read_averages(self) -> HourlyAverages:
        today = manila_today()
        if today not in _averages_by_day:
            end = at_manila(today)
            visits = await self.visits.list_between(end - timedelta(weeks=WEEKS), end)
            _averages_by_day.clear()
            _averages_by_day[today] = average_presence(visits)
        return _averages_by_day[today]


def _is_open(hours: DayHours | None) -> bool:
    if hours is None or hours.opening_time is None or hours.closing_time is None:
        return False
    return hours.opening_time <= manila_now().time() < hours.closing_time
