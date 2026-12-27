from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import select

from app.billing.coaching_packs import CoachingPackDirectory
from app.core.audit import record
from app.core.clock import utc_now
from app.core.database import SessionDep

from ..models import CoachingSession
from ..values import SessionStatus
from ._shared import status_entry


class PackCancellation:
    """Cancels what is still booked on a pack whose payment is cancelled."""

    def __init__(
        self, session: SessionDep, packs: Annotated[CoachingPackDirectory, Depends()]
    ) -> None:
        self.session = session
        self.packs = packs

    async def cancel_scheduled(self, pack_id: UUID) -> int:
        """Cancel the pack's scheduled sessions and return how many. Does not commit."""
        # Waits for a reservation in progress, so its session is cancelled too
        await self.packs.get(pack_id, for_update=True)
        statement = (
            select(CoachingSession)
            .where(
                CoachingSession.coaching_pack_id == pack_id,
                CoachingSession.status == SessionStatus.SCHEDULED,
            )
            .order_by(CoachingSession.id)
            .with_for_update()
        )
        rows = (await self.session.scalars(statement)).all()
        for row in rows:
            self._cancel(row)
        await self.session.flush()
        return len(rows)

    def _cancel(self, row: CoachingSession) -> None:
        row.status = SessionStatus.CANCELLED.value
        row.cancelled_at = utc_now()
        row.is_returned = True
        changes = {
            "status": {"before": SessionStatus.SCHEDULED.value, "after": row.status},
            "is_returned": {"before": None, "after": True},
        }
        record(self.session, status_entry("coaching_session.cancel", row.id, changes))
