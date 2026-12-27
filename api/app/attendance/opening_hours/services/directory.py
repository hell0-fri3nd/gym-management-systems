from dataclasses import dataclass
from datetime import date, time

from sqlalchemy import or_, select

from app.core.database import SessionDep

from ..models import OpeningHour


@dataclass(frozen=True, slots=True, kw_only=True)
class DayHours:
    """In the gym's own time. Both times None: closed that day."""

    opening_time: time | None
    closing_time: time | None


class OpeningHoursDirectory:
    """Says when the gym is open, for this and other domains."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def for_day(self, day: date) -> DayHours | None:
        """Return the day's hours. A holiday wins over its weekday. None when not set up."""
        statement = (
            select(OpeningHour)
            .where(or_(OpeningHour.weekday == day.isoweekday(), OpeningHour.holiday_date == day))
            .order_by(OpeningHour.holiday_date.nulls_last())
            .limit(1)
        )
        row = await self.session.scalar(statement)
        return _to_hours(row) if row else None

    async def for_week(self) -> dict[int, DayHours]:
        """Return the usual hours by weekday, 1 (Monday) to 7 (Sunday), without holidays."""
        statement = (
            select(OpeningHour)
            .where(OpeningHour.weekday.is_not(None))
            .order_by(OpeningHour.weekday)
        )
        rows = await self.session.scalars(statement)
        return {row.weekday: _to_hours(row) for row in rows if row.weekday is not None}


def _to_hours(row: OpeningHour) -> DayHours:
    return DayHours(opening_time=row.opening_time, closing_time=row.closing_time)
