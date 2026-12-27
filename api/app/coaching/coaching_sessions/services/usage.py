from collections.abc import Collection
from uuid import UUID

from sqlalchemy import func, select

from app.core.database import SessionDep

from ..models import CoachingSession


class SessionUsage:
    """How many sessions of a pack are used."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def used_counts(self, pack_ids: Collection[UUID]) -> dict[UUID, int]:
        """Count each pack's sessions that did not go back to it. 0 when there are none."""
        if not pack_ids:
            return {}
        statement = (
            select(CoachingSession.coaching_pack_id, func.count())
            .where(
                CoachingSession.coaching_pack_id.in_(pack_ids),
                CoachingSession.is_returned.is_distinct_from(True),
            )
            .group_by(CoachingSession.coaching_pack_id)
        )
        counts = {pack_id: count for pack_id, count in await self.session.execute(statement)}
        return {pack_id: counts.get(pack_id, 0) for pack_id in pack_ids}
