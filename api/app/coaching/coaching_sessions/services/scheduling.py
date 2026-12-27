from typing import Annotated

from fastapi import Depends
from sqlalchemy.exc import IntegrityError

from app.core.audit import record
from app.core.database import SessionDep
from app.core.exceptions import ConflictError

from ..models import CoachingSession
from ..schemas import SessionRead
from ..values import NewSession, SessionStatus
from ._shared import status_entry
from .reads import SessionReads

NO_OVERLAP = "ex_coaching_sessions_coach_user_id_starts_at_ends_at"


class SessionScheduling:
    """Adds a session. The caller has already checked the pack, the time and the membership."""

    def __init__(self, session: SessionDep, reads: Annotated[SessionReads, Depends()]) -> None:
        self.session = session
        self.reads = reads

    async def schedule(self, new: NewSession) -> SessionRead:
        """Add the session. Does not commit. Raises `ConflictError` when the time is taken."""
        row = CoachingSession(
            coaching_pack_id=new.coaching_pack_id,
            coach_user_id=new.coach_user_id,
            starts_at=new.starts_at,
            ends_at=new.ends_at,
            type=new.type,
            status=SessionStatus.SCHEDULED.value,
        )
        self.session.add(row)
        try:
            await self.session.flush()
        except IntegrityError as error:
            if NO_OVERLAP not in str(error.orig):
                raise
            raise ConflictError("slot_taken", "Someone just took this time.") from error
        changes = {
            "coaching_pack_id": {"before": None, "after": str(row.coaching_pack_id)},
            "coach_user_id": {"before": None, "after": str(row.coach_user_id)},
            "starts_at": {"before": None, "after": row.starts_at.isoformat()},
            "status": {"before": None, "after": row.status},
        }
        record(self.session, status_entry("coaching_session.create", row.id, changes))
        return await self.reads.describe(row)
