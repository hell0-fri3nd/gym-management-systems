from collections.abc import Collection
from datetime import datetime
from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import func, select

from app.billing.coaching_packs import CoachingPackDirectory
from app.core.clock import utc_now
from app.core.database import SessionDep

from ..models import CoachingSession
from ..values import SessionStatus, SessionSummary
from .pack_members import PackMembers


class SessionDirectory:
    """Sessions for the other resources and domains. Checks no permission."""

    def __init__(
        self,
        session: SessionDep,
        packs: Annotated[CoachingPackDirectory, Depends()],
        members: Annotated[PackMembers, Depends()],
    ) -> None:
        self.session = session
        self.packs = packs
        self.members = members

    async def list_for_coach(
        self, coach_id: UUID, starts_at: datetime, ends_at: datetime
    ) -> list[SessionSummary]:
        """Return the coach's sessions that start in the half open range, earliest first.

        Every status is included, cancelled too.
        """
        statement = (
            select(CoachingSession)
            .where(
                CoachingSession.coach_user_id == coach_id,
                CoachingSession.starts_at >= starts_at,
                CoachingSession.starts_at < ends_at,
            )
            .order_by(CoachingSession.starts_at, CoachingSession.id)
        )
        rows = (await self.session.scalars(statement)).all()
        members = await self.members.members_of({row.coaching_pack_id for row in rows})
        return [
            _summarize(row, members[row.coaching_pack_id])
            for row in rows
            if row.coaching_pack_id in members
        ]

    async def next_for_member(self, member_id: UUID) -> SessionSummary | None:
        """Return the member's next scheduled session, or None."""
        packs = await self.packs.list_for_member(member_id)
        statement = (
            select(CoachingSession)
            .where(
                CoachingSession.coaching_pack_id.in_([pack.id for pack in packs]),
                CoachingSession.status == SessionStatus.SCHEDULED,
                CoachingSession.starts_at > utc_now(),
            )
            .order_by(CoachingSession.starts_at)
            .limit(1)
        )
        row = (await self.session.scalars(statement)).first()
        return _summarize(row, member_id) if row else None

    async def last_done_by_pack(self, pack_ids: Collection[UUID]) -> dict[UUID, datetime]:
        """Return when each pack's last done session started. Packs without one are left out."""
        statement = (
            select(CoachingSession.coaching_pack_id, func.max(CoachingSession.starts_at))
            .where(
                CoachingSession.coaching_pack_id.in_(pack_ids),
                CoachingSession.status == SessionStatus.DONE,
            )
            .group_by(CoachingSession.coaching_pack_id)
        )
        return {pack_id: last for pack_id, last in await self.session.execute(statement)}


def _summarize(row: CoachingSession, member_id: UUID) -> SessionSummary:
    return SessionSummary(
        id=row.id,
        coaching_pack_id=row.coaching_pack_id,
        member_user_id=member_id,
        coach_user_id=row.coach_user_id,
        starts_at=row.starts_at,
        ends_at=row.ends_at,
        type=row.type,
        status=row.status,
    )
