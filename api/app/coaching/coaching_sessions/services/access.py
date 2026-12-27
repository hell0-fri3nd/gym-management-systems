from dataclasses import dataclass
from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import select

from app.billing.coaching_packs import CoachingPackDirectory
from app.core.database import SessionDep
from app.core.exceptions import ConflictError, NotFoundError
from app.core.security import CurrentUser, Role, has_role

from ..models import CoachingSession
from ..values import SessionStatus


@dataclass(frozen=True, slots=True)
class LockedSession:
    """A scheduled session, locked until the transaction ends."""

    row: CoachingSession
    is_own_coach: bool


class SessionAccess:
    """Finds and locks a session for someone who may change it."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        packs: Annotated[CoachingPackDirectory, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.packs = packs

    async def lock_for_party(self, session_id: UUID) -> LockedSession:
        """Lock it for its member, its coach, Staff or Admin. Raises `NotFoundError` for others."""
        row = await self._lock(session_id)
        is_own_coach = self._is_own_coach(row)
        if not (
            is_own_coach
            or has_role(self.user, Role.STAFF, Role.ADMIN)
            or await self._is_own_member(row)
        ):
            raise _not_found()
        _require_scheduled(row)
        return LockedSession(row, is_own_coach)

    async def lock_for_coach(self, session_id: UUID) -> CoachingSession:
        """Lock it for its coach only. Raises `NotFoundError` for anyone else."""
        row = await self._lock(session_id)
        if not self._is_own_coach(row):
            raise _not_found()
        _require_scheduled(row)
        return row

    async def _lock(self, session_id: UUID) -> CoachingSession:
        statement = (
            select(CoachingSession).where(CoachingSession.id == session_id).with_for_update()
        )
        if (row := (await self.session.scalars(statement)).first()) is None:
            raise _not_found()
        return row

    def _is_own_coach(self, row: CoachingSession) -> bool:
        return has_role(self.user, Role.COACH) and row.coach_user_id == self.user.id

    async def _is_own_member(self, row: CoachingSession) -> bool:
        if not has_role(self.user, Role.MEMBER):
            return False
        pack = await self.packs.get(row.coaching_pack_id)
        return pack is not None and pack.member_user_id == self.user.id


def _not_found() -> NotFoundError:
    return NotFoundError("coaching_session_not_found", "Coaching session not found.")


def _require_scheduled(row: CoachingSession) -> None:
    if row.status != SessionStatus.SCHEDULED:
        raise ConflictError(
            "session_not_scheduled", f"This session is already marked {row.status}."
        )
