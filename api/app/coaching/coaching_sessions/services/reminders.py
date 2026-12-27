from collections.abc import Sequence
from datetime import timedelta
from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import exists, func, select

from app.core.audit import record
from app.core.clock import manila_now, utc_now
from app.core.database import SessionDep
from app.core.models import AuditEvent
from app.identity.users import UserDirectory
from app.notifications.notifications import Notice, Notifier, may_remind_at

from ..models import CoachingSession
from ..schemas import SessionRead
from ..values import SessionStatus
from ._shared import SESSIONS_TABLE, format_time, status_entry
from .reads import SessionReads

AHEAD = timedelta(hours=1)
ACTION = "coaching_session.remind"


class SessionReminders:
    """Tells members that their session is in 1 hour. For the job runner."""

    def __init__(
        self,
        session: SessionDep,
        reads: Annotated[SessionReads, Depends()],
        users: Annotated[UserDirectory, Depends()],
        notifier: Annotated[Notifier, Depends()],
    ) -> None:
        self.session = session
        self.reads = reads
        self.users = users
        self.notifier = notifier

    async def send_due(self) -> int:
        """Remind about each session starting within the hour, once. Returns how many.

        Nothing is sent before 8 AM or after 8 PM, or to someone who stopped reminders.
        """
        if not may_remind_at(manila_now()):
            return 0
        # One run at a time: the next one then sees the events that say who was reminded
        await self.session.execute(select(func.pg_advisory_xact_lock(func.hashtext(ACTION))))
        reads = await self.reads.describe_many(await self._find_due())
        members = await self.users.get_many({r.member_user_id for r in reads if r.member_user_id})
        due = [
            (read, member.id)
            for read in reads
            if read.member_user_id
            and (member := members.get(read.member_user_id))
            and member.reminders_stopped_at is None
        ]
        for read, member_id in due:
            await self.notifier.notify(_reminder(read, member_id))
            record(self.session, status_entry(ACTION, read.id, {}))
        await self.session.commit()
        await self.notifier.deliver_pending()
        return len(due)

    async def _find_due(self) -> Sequence[CoachingSession]:
        now = utc_now()
        was_reminded = exists().where(
            AuditEvent.target_type == SESSIONS_TABLE,
            AuditEvent.target_id == CoachingSession.id,
            AuditEvent.action == ACTION,
        )
        statement = (
            select(CoachingSession)
            .where(
                CoachingSession.status == SessionStatus.SCHEDULED,
                CoachingSession.starts_at > now,
                CoachingSession.starts_at <= now + AHEAD,
                ~was_reminded,
            )
            .with_for_update(of=CoachingSession)
        )
        return (await self.session.scalars(statement)).all()


def _reminder(read: SessionRead, member_id: UUID) -> Notice:
    return Notice(
        user_id=member_id,
        kind="session_reminder",
        title="Your coaching session is coming up",
        body=f"Your coaching session starts at {format_time(read.starts_at)} today.",
        channels=frozenset({"app", "text"}),
    )
