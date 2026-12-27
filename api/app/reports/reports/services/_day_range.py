from collections.abc import Iterator
from dataclasses import dataclass
from datetime import date, datetime, timedelta
from itertools import batched

from app.core.clock import MANILA, at_manila, manila_today

from ..schemas import ReportPeriod, ReportQuery

ONE_DAY = timedelta(days=1)


def day_of(moment: datetime) -> date:
    """Return the day at the gym when it happened."""
    return moment.astimezone(MANILA).date()


@dataclass(frozen=True, slots=True)
class DayRange:
    """Days at the gym, both ends included. Empty when it ends before it starts."""

    starts_on: date
    ends_on: date

    @classmethod
    def month_of(cls, day: date) -> "DayRange":
        first = day.replace(day=1)
        next_first = (first + timedelta(days=32)).replace(day=1)
        return cls(first, next_first - ONE_DAY)

    @classmethod
    def week_of(cls, day: date) -> "DayRange":
        monday = day - timedelta(days=day.weekday())
        return cls(monday, monday + timedelta(days=6))

    @classmethod
    def of_query(cls, query: ReportQuery) -> "DayRange":
        day = query.day or manila_today()
        return cls.month_of(day) if query.period is ReportPeriod.MONTH else cls(day, day)

    @property
    def starts_at(self) -> datetime:
        return at_manila(self.starts_on)

    @property
    def ends_at(self) -> datetime:
        """The first moment after the range."""
        return at_manila(self.ends_on + ONE_DAY)

    def until(self, day: date) -> "DayRange":
        """Cut off the days after `day`."""
        return DayRange(self.starts_on, min(self.ends_on, day))

    def __contains__(self, moment: datetime) -> bool:
        return self.starts_at <= moment < self.ends_at

    def __len__(self) -> int:
        return max((self.ends_on - self.starts_on).days + 1, 0)

    def __iter__(self) -> Iterator[date]:
        return (self.starts_on + timedelta(days=offset) for offset in range(len(self)))

    def weeks(self) -> "list[DayRange]":
        """Split into blocks of 7 days from the first day; the last may be shorter."""
        return [DayRange(block[0], block[-1]) for block in batched(self, 7)]
