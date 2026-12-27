from dataclasses import dataclass
from datetime import date, datetime, time, timedelta

from app.core.clock import at_manila

DAYS = 14


@dataclass(frozen=True, slots=True)
class Timeframe:
    """The 14 days that end today. Day 0 is the first, day 13 is today, day 14 is tomorrow."""

    today: date
    now: datetime

    def day(self, number: int) -> date:
        return self.today + timedelta(days=number - DAYS + 1)

    def at(self, number: int, clock_time: time) -> datetime:
        return at_manila(self.day(number), clock_time)

    def has_happened(self, moment: datetime) -> bool:
        return moment <= self.now
