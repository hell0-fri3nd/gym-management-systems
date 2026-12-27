from datetime import timedelta
from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.core.audit import AuditEntry, Outcome, record
from app.core.clock import manila_now, manila_today
from app.core.database import SessionDep
from app.core.models import AuditEvent
from app.core.rate_limit import RateLimit, enforce_rate_limit
from app.core.security import CurrentUser, Role, require_role
from app.notifications.notifications import (
    DeliveryResult,
    NotificationChannel,
    NotifierDep,
    may_remind_at,
)
from app.notifications.reminder_settings import ReminderSettingDirectory

from ..schemas import ReminderDeliveryRead, ReminderResultRead
from ._shared import build_notices
from .member import REMIND_ACTION, RemindableMember, refuse

# Every text costs money, and nobody wants many of them
REMIND_LIMIT = RateLimit(REMIND_ACTION, 5, timedelta(hours=1))


class ManualReminder:
    """A renewal reminder that Staff send now, by the channels ticked in the settings."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        notifier: NotifierDep,
        remindable: Annotated[RemindableMember, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.notifier = notifier
        self.remindable = remindable

    async def send(self, member_id: UUID) -> ReminderResultRead:
        """Remind one member and return each channel's result.

        Raises `NotFoundError`, `RateLimitedError`, or `ConflictError` naming the cause.
        """
        require_role(self.user, Role.STAFF, Role.ADMIN)
        target = await self.remindable.find(member_id)
        await self._check_when(member_id)
        settings = await ReminderSettingDirectory(self.session).get()
        notices = build_notices(target, settings, manila_today())
        if not notices:
            await refuse(member_id, "no_channel", "No reminder channel reaches this member.")
        queued = [await self.notifier.queue(notice) for notice in notices]
        channels = sorted(channel for notice in notices for channel in notice.channels)
        changes = {"channels": channels}
        entry = AuditEntry(
            action=REMIND_ACTION, target_type="users", target_id=member_id, changes=changes
        )
        record(self.session, entry)
        await self.session.commit()
        results = await self.notifier.deliver([row_id for ids in queued for row_id in ids])
        if NotificationChannel.APP in channels:
            # The bell needs no provider: it is there as soon as the row is
            results.insert(0, DeliveryResult(NotificationChannel.APP, None))
        return ReminderResultRead(
            deliveries=[ReminderDeliveryRead.model_validate(result) for result in results]
        )

    async def _check_when(self, member_id: UUID) -> None:
        if not may_remind_at(manila_now()):
            message = "Reminders can be sent from 8:00 AM to 8:00 PM."
            await refuse(member_id, "outside_reminder_hours", message)
        is_sent_to_member = (
            AuditEvent.target_id == member_id,
            AuditEvent.outcome == Outcome.SUCCESS,
        )
        await enforce_rate_limit(self.session, REMIND_LIMIT, *is_sent_to_member)
