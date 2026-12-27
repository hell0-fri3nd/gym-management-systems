from collections.abc import Collection
from datetime import datetime
from uuid import UUID

from sqlalchemy import func, select

from app.core.database import SessionDep

from ..models import CoachingSession
from ..values import BookedTime, SessionStatus


class BookedTimes:
    """When a coach or a member is already busy."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def list_between(
        self, coach_id: UUID, starts_at: datetime, ends_at: datetime
    ) -> list[BookedTime]:
        """Return the coach's sessions that touch the period and are not cancelled."""
        statement = (
            select(CoachingSession.starts_at, CoachingSession.ends_at)
            .where(
                CoachingSession.coach_user_id == coach_id,
                CoachingSession.status != SessionStatus.CANCELLED,
                CoachingSession.starts_at < ends_at,
                CoachingSession.ends_at > starts_at,
            )
            .order_by(CoachingSession.starts_at)
        )
        return [
            BookedTime(starts_at=start, ends_at=end)
            for start, end in await self.session.execute(statement)
        ]

    async def lock_member(self, member_id: UUID) -> None:
        """Hold the member's bookings until the transaction ends. Taken after the pack's lock.

        Two packs have two row locks, so those alone would let one time be booked twice.
        """
        key = func.hashtextextended(f"coaching_member:{member_id}", 0)
        await self.session.execute(select(func.pg_advisory_xact_lock(key)))

    async def has_overlap(
        self, pack_ids: Collection[UUID], starts_at: datetime, ends_at: datetime
    ) -> bool:
        """Say whether a session of these packs, not cancelled, touches the period."""
        statement = (
            select(CoachingSession.id)
            .where(
                CoachingSession.coaching_pack_id.in_(pack_ids),
                CoachingSession.status != SessionStatus.CANCELLED,
                CoachingSession.starts_at < ends_at,
                CoachingSession.ends_at > starts_at,
            )
            .limit(1)
        )
        return await self.session.scalar(statement) is not None
