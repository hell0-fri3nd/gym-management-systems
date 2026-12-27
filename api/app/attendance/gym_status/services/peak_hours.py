from collections import Counter
from collections.abc import Collection, Iterable, Iterator, Mapping
from datetime import datetime, timedelta

from app.attendance.opening_hours import DayHours
from app.attendance.visit_events import Visit
from app.core.clock import MANILA

from ..schemas import Busyness, HourRead, PeakHoursRead

WEEKS = 4
HIGHEST_LEVEL = 10

type HourlyAverages = Mapping[tuple[int, int], float]
"""How many people are usually there, by weekday (1 to 7) and hour. Never leaves this package."""


def average_presence(visits: Iterable[Visit]) -> HourlyAverages:
    """Return the average of `WEEKS` whole weeks of visits.

    A visit without a check-out counts only in the hour it began: when it ended is not known.
    """
    counts: Counter[tuple[int, int]] = Counter()
    for visit in visits:
        if visit.checked_in_at is None:
            continue
        for hour in _hours_between(
            visit.checked_in_at, visit.checked_out_at or visit.checked_in_at
        ):
            counts[hour.isoweekday(), hour.hour] += 1
    return {when: count / WEEKS for when, count in counts.items()}


def describe_now(people: int, averages: HourlyAverages) -> Busyness:
    """Put the gym now into words, against the busiest hour of a usual week."""
    share = people / max(averages.values(), default=0) if averages else 0
    if share < 1 / 3:
        return Busyness.QUIET
    return Busyness.MODERATE if share < 2 / 3 else Busyness.BUSY


def describe_weekday(
    weekday: int, hours: DayHours | None, averages: HourlyAverages
) -> PeakHoursRead:
    """Return how busy each open hour of the weekday is, compared with its busiest hour."""
    usual = {hour: averages.get((weekday, hour), 0.0) for hour in _open_hours(hours)}
    busiest = max(usual, key=lambda hour: usual[hour], default=None)
    if busiest is None or not usual[busiest]:
        flat = [HourRead(hour=hour, level=0) for hour in usual]
        return PeakHoursRead(weekday=weekday, busiest_hour=None, quietest_hour=None, hours=flat)
    return PeakHoursRead(
        weekday=weekday,
        busiest_hour=busiest,
        quietest_hour=min(usual, key=lambda hour: usual[hour]),
        hours=[
            HourRead(hour=hour, level=round(HIGHEST_LEVEL * average / usual[busiest]))
            for hour, average in usual.items()
        ],
    )


def describe_today(
    visits: Iterable[Visit], hours: DayHours | None, averages: HourlyAverages, now: datetime
) -> list[HourRead]:
    """Return how busy each hour of today was, on the scale of this weekday's usual hours.

    The open hours, and any before or after them when someone was in.
    """
    counts: Counter[int] = Counter()
    for visit in visits:
        if visit.checked_in_at is None or not visit.is_counted:
            continue
        end = now if visit.is_present else visit.checked_out_at or visit.checked_in_at
        present = _hours_between(visit.checked_in_at, end)
        counts.update(hour.hour for hour in present if hour.date() == now.date())
    seen = [*_open_hours(hours), *counts]
    shown = range(min(seen), max(seen) + 1) if seen else range(0)
    usual = max((averages.get((now.isoweekday(), hour), 0.0) for hour in shown), default=0)
    busiest = usual or max(counts.values(), default=0)
    return [
        HourRead(hour=hour, level=_level_of(counts[hour], busiest) if counts[hour] else 0)
        for hour in shown
    ]


def _level_of(people: int, busiest: float) -> int:
    # At least 1, so an hour with anyone in never looks empty
    return min(HIGHEST_LEVEL, max(1, round(HIGHEST_LEVEL * people / busiest)))


def _hours_between(starts_at: datetime, ends_at: datetime) -> Iterator[datetime]:
    end = ends_at.astimezone(MANILA)
    hour = starts_at.astimezone(MANILA).replace(minute=0, second=0, microsecond=0)
    while hour <= end:
        yield hour
        hour += timedelta(hours=1)


def _open_hours(hours: DayHours | None) -> Collection[int]:
    if hours is None or hours.opening_time is None or hours.closing_time is None:
        return []
    last = hours.closing_time.hour - (0 if hours.closing_time.minute else 1)
    return range(hours.opening_time.hour, last + 1)
