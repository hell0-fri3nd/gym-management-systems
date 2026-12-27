from collections.abc import Iterator
from datetime import UTC, date, timedelta
from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import or_, select

from app.coaching.coaching_sessions import BookedTime, BookedTimes
from app.core.clock import at_manila, utc_now
from app.core.database import SessionDep
from app.identity.users import UserDirectory

from ..models import CoachAvailability
from ..values import OpenSlot
from ._shared import is_active_coach


class SlotDirectory:
    """The times a coach offers, worked out from their availability and their sessions."""

    def __init__(
        self,
        session: SessionDep,
        users: Annotated[UserDirectory, Depends()],
        booked: Annotated[BookedTimes, Depends()],
    ) -> None:
        self.session = session
        self.users = users
        self.booked = booked

    async def list_slots(self, coach_id: UUID, from_day: date, to_day: date) -> list[OpenSlot]:
        """Return the coach's future times on these days, both included, earliest first.

        Empty when the person is not an active coach. The caller limits the range.
        """
        if not is_active_coach(await self.users.get(coach_id)):
            return []
        rows = await self._find_availabilities(coach_id, from_day, to_day)
        booked = await self.booked.list_between(
            coach_id, at_manila(from_day), at_manila(to_day + timedelta(days=1))
        )
        now = utc_now()
        slots = [
            slot
            for day in _days(from_day, to_day)
            for row in rows
            if row.available_date == day or row.weekday == day.isoweekday()
            for slot in _split(row, day, booked)
            if slot.starts_at > now
        ]
        return sorted(slots, key=lambda slot: slot.starts_at)

    async def _find_availabilities(
        self, coach_id: UUID, from_day: date, to_day: date
    ) -> list[CoachAvailability]:
        statement = select(CoachAvailability).where(
            CoachAvailability.coach_user_id == coach_id,
            or_(
                CoachAvailability.weekday.is_not(None),
                CoachAvailability.available_date.between(from_day, to_day),
            ),
        )
        return list(await self.session.scalars(statement))


def _days(from_day: date, to_day: date) -> Iterator[date]:
    for offset in range((to_day - from_day).days + 1):
        yield from_day + timedelta(days=offset)


def _split(row: CoachAvailability, day: date, booked: list[BookedTime]) -> Iterator[OpenSlot]:
    length = timedelta(minutes=row.session_minutes)
    starts_at = at_manila(day, row.start_time).astimezone(UTC)
    closes_at = at_manila(day, row.end_time).astimezone(UTC)
    while (ends_at := starts_at + length) <= closes_at:
        yield OpenSlot(
            coach_user_id=row.coach_user_id,
            starts_at=starts_at,
            ends_at=ends_at,
            is_taken=any(b.starts_at < ends_at and starts_at < b.ends_at for b in booked),
        )
        starts_at = ends_at
