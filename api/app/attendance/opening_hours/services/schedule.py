from datetime import date
from typing import Any

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import ConflictError
from app.core.security import CurrentUser, Role, require_role

from ..models import OpeningHour
from ..schemas import (
    HolidayRead,
    HolidayWrite,
    OpeningHoursRead,
    OpeningHoursReplace,
    WeekdayHoursRead,
    WeekdayHoursWrite,
)


class OpeningHourService:
    """Weekly opening hours and holidays."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def read(self) -> OpeningHoursRead:
        """Return the week and every holiday, in order."""
        rows = await self._list()
        return OpeningHoursRead(
            week=[WeekdayHoursRead.model_validate(row) for row in rows if row.weekday],
            holidays=[HolidayRead.model_validate(row) for row in rows if row.holiday_date],
        )

    async def replace(self, hours: OpeningHoursReplace) -> OpeningHoursRead:
        """Make the week and holidays exactly these. Raises `ConflictError` on a clash."""
        require_role(self.user, Role.ADMIN)
        before = await self.read()
        saved = {_day_of(row): row for row in await self._list()}
        for day in (*hours.week, *hours.holidays):
            self._save(day, saved.pop(_day_of(day), None))
        for row in saved.values():
            await self.session.delete(row)
        try:
            await self.session.flush()
        except IntegrityError as error:
            raise ConflictError(
                "opening_hours_changed", "Someone else changed the hours. Please try again."
            ) from error
        after = await self.read()
        self._record(before, after)
        await self.session.commit()
        return after

    def _save(self, day: WeekdayHoursWrite | HolidayWrite, row: OpeningHour | None) -> None:
        if row is None:
            self.session.add(OpeningHour(**day.model_dump()))
            return
        row.opening_time, row.closing_time = day.opening_time, day.closing_time

    def _record(self, before: OpeningHoursRead, after: OpeningHoursRead) -> None:
        old, new = before.model_dump(mode="json"), after.model_dump(mode="json")
        changes: dict[str, Any] = {
            field: {"before": old[field], "after": new[field]}
            for field in new
            if old[field] != new[field]
        }
        entry = AuditEntry(
            action="opening_hours.update", target_type="opening_hours", changes=changes
        )
        record(self.session, entry)

    async def _list(self) -> list[OpeningHour]:
        statement = select(OpeningHour).order_by(OpeningHour.weekday, OpeningHour.holiday_date)
        return list(await self.session.scalars(statement))


def _day_of(day: OpeningHour | WeekdayHoursWrite | HolidayWrite) -> int | date | None:
    return getattr(day, "weekday", None) or getattr(day, "holiday_date", None)
