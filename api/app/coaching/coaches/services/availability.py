from collections.abc import Sequence
from itertools import combinations
from typing import Any

from sqlalchemy import delete, func, or_, select

from app.core.audit import AuditEntry, record
from app.core.clock import manila_today
from app.core.database import SessionDep
from app.core.exceptions import InvalidValueError
from app.core.security import CurrentUser, Role, require_role

from ..models import CoachAvailability
from ..schemas import AvailabilityRead, AvailabilityReplace, AvailableTime


class AvailabilityService:
    """A coach's own available times."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def read(self) -> AvailabilityRead:
        """Return the weekly times and the dates that are not over yet."""
        require_role(self.user, Role.COACH)
        statement = (
            select(CoachAvailability)
            .where(
                CoachAvailability.coach_user_id == self.user.id,
                or_(
                    CoachAvailability.weekday.is_not(None),
                    CoachAvailability.available_date >= manila_today(),
                ),
            )
            .order_by(
                CoachAvailability.weekday,
                CoachAvailability.available_date,
                CoachAvailability.start_time,
            )
        )
        rows = await self.session.scalars(statement)
        return AvailabilityRead(availabilities=[AvailableTime.model_validate(r) for r in rows])

    async def replace(self, body: AvailabilityReplace) -> AvailabilityRead:
        """Replace the whole set. Booked sessions stay, and their times show as taken.

        Raises `InvalidValueError` when two of the times overlap.
        """
        require_role(self.user, Role.COACH)
        times = body.availabilities
        if any(first.overlaps(second) for first, second in combinations(times, 2)):
            raise InvalidValueError(
                "overlapping_times", "Two of these times overlap.", "availabilities"
            )
        # Two saves at once would otherwise each keep their own set
        lock_key = func.hashtextextended(f"coach_availabilities:{self.user.id}", 0)
        await self.session.execute(select(func.pg_advisory_xact_lock(lock_key)))
        is_own = CoachAvailability.coach_user_id == self.user.id
        before = (await self.session.scalars(select(CoachAvailability).where(is_own))).all()
        entry = _entry([AvailableTime.model_validate(row) for row in before], times)
        await self.session.execute(delete(CoachAvailability).where(is_own))
        self.session.add_all(
            CoachAvailability(coach_user_id=self.user.id, **time.model_dump()) for time in times
        )
        record(self.session, entry)
        await self.session.commit()
        return await self.read()


def _entry(before: Sequence[AvailableTime], after: Sequence[AvailableTime]) -> AuditEntry:
    return AuditEntry(
        action="coach_availability.replace",
        target_type="coach_availabilities",
        changes={"availabilities": {"before": _dump(before), "after": _dump(after)}},
    )


def _dump(times: Sequence[AvailableTime]) -> list[dict[str, Any]]:
    return [time.model_dump(mode="json", exclude_none=True) for time in times]
