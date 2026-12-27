from datetime import datetime
from uuid import UUID

from sqlalchemy import select

from app.core.database import SessionDep

from ..models import CoachingSession
from ..values import BookedTime, SessionStatus


class BookedTimes:
    """When a coach is already busy."""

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
