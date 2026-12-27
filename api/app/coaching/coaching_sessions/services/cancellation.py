import logging
from collections.abc import Collection
from datetime import timedelta
from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy.exc import SQLAlchemyError

from app.core.audit import record
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.notifications.notifications import Notice, Notifier

from ..models import CoachingSession
from ..schemas import SessionRead
from ..values import SessionStatus
from ._shared import audit_refusal, format_day, format_time, status_entry
from .access import SessionAccess
from .reads import SessionReads

FREE_CANCELLATION = timedelta(hours=12)
ACTION = "coaching_session.cancel"

logger = logging.getLogger(__name__)


class CancellationService:
    """Cancels a session, and decides whether it goes back to the pack."""

    def __init__(
        self,
        session: SessionDep,
        access: Annotated[SessionAccess, Depends()],
        reads: Annotated[SessionReads, Depends()],
        notifier: Annotated[Notifier, Depends()],
    ) -> None:
        self.session = session
        self.access = access
        self.reads = reads
        self.notifier = notifier

    async def cancel(self, session_id: UUID) -> SessionRead:
        """Cancel it. Returned 12 hours or more ahead, or whenever its coach cancels.

        Raises `NotFoundError` for someone who is not a party to it, `ConflictError` when it
        is no longer scheduled.
        """
        async with audit_refusal(ACTION, session_id):
            locked = await self.access.lock_for_party(session_id)
        self._apply(locked.row, is_by_coach=locked.is_own_coach)
        read = await self.reads.describe(locked.row)
        notice_ids: list[UUID] = []
        if locked.is_own_coach and read.member_user_id:
            notice_ids = await self.notifier.queue(_cancelled_notice(read, read.member_user_id))
        await self.session.commit()
        if notice_ids:
            await self._deliver(notice_ids)
        return read

    def _apply(self, row: CoachingSession, *, is_by_coach: bool) -> None:
        now = utc_now()
        row.is_returned = is_by_coach or row.starts_at - now >= FREE_CANCELLATION
        row.cancelled_at = now
        row.status = SessionStatus.CANCELLED.value
        changes = {
            "status": {"before": SessionStatus.SCHEDULED.value, "after": row.status},
            "is_returned": {"before": None, "after": row.is_returned},
        }
        record(self.session, status_entry(ACTION, row.id, changes))

    async def _deliver(self, notice_ids: Collection[UUID]) -> None:
        # The cancellation is already saved. What was not sent stays pending for the next delivery
        try:
            await self.notifier.deliver(notice_ids)
        except SQLAlchemyError:
            logger.exception("The notice of a cancelled session was not delivered")


def _cancelled_notice(read: SessionRead, member_id: UUID) -> Notice:
    when = f"{format_day(read.starts_at)} at {format_time(read.starts_at)}"
    return Notice(
        user_id=member_id,
        kind="session_cancelled",
        title="Your coaching session was cancelled",
        body=(
            f"Your coach {read.coach_name or ''}".rstrip()
            + f" cancelled your session on {when}. You got the session back."
        ),
        channels=frozenset({"app", "text"}),
    )
