from collections import Counter
from collections.abc import Collection
from datetime import date, timedelta

from app.attendance.visits import VisitSummary
from app.core.clock import MANILA, manila_today

from ..schemas import BusyHour
from ._day_range import ONE_DAY, DayRange

WEEKS = 4


def four_weeks_until(day: date) -> DayRange:
    """Return the last 28 whole days up to `day`: today is left out, it is not over yet."""
    last = min(day, manila_today() - ONE_DAY)
    return DayRange(last - timedelta(weeks=WEEKS) + ONE_DAY, last)


def average_by_hour(visits: Collection[VisitSummary]) -> list[BusyHour]:
    """Return the average check-ins of each weekday and hour, from four weeks of visits."""
    moments = [visit.checked_in_at.astimezone(MANILA) for visit in visits if visit.checked_in_at]
    counts = Counter((moment.isoweekday(), moment.hour) for moment in moments)
    return [
        BusyHour(weekday=weekday, hour=hour, average_check_ins=count / WEEKS)
        for (weekday, hour), count in sorted(counts.items())
    ]
