from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.core.audit import record
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.exceptions import ConflictError
from app.core.security import CurrentUser, Role, require_role

from ..schemas import SessionRead
from ..values import SessionStatus
from ._shared import audit_refusal, status_entry
from .access import SessionAccess
from .reads import SessionReads


class SettlementService:
    """A coach says how their own session went. Done or missed, it counts as used."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        access: Annotated[SessionAccess, Depends()],
        reads: Annotated[SessionReads, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.access = access
        self.reads = reads

    async def complete(self, session_id: UUID) -> SessionRead:
        """Mark it done. Raises `NotFoundError`, or `ConflictError` when it is not possible now."""
        return await self._settle(session_id, SessionStatus.DONE, "coaching_session.complete")

    async def miss(self, session_id: UUID) -> SessionRead:
        """Mark it missed. Raises `NotFoundError`, or `ConflictError` when not possible now."""
        return await self._settle(session_id, SessionStatus.MISSED, "coaching_session.miss")

    async def _settle(self, session_id: UUID, status: SessionStatus, action: str) -> SessionRead:
        require_role(self.user, Role.COACH)
        async with audit_refusal(action, session_id):
            row = await self.access.lock_for_coach(session_id)
            if row.starts_at > utc_now():
                raise ConflictError("session_not_started", "This session has not started yet.")
        changes = {"status": {"before": row.status, "after": status.value}}
        row.status = status.value
        record(self.session, status_entry(action, row.id, changes))
        read = await self.reads.describe(row)
        await self.session.commit()
        return read
