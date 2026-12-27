from collections.abc import Collection
from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert

from app.core.audit import AuditEntry, record
from app.core.clock import manila_now
from app.core.database import SessionDep

from ..models import Notification
from ..reminder_hours import RENEWAL_REMINDER, may_remind_at
from .delivery import ChannelDelivery, DeliveryResult
from .notices import Notice, NotificationChannel
from .rows import build_row


class Notifier:
    """Tells people things. A failed delivery is recorded and never undoes the change."""

    def __init__(
        self, session: SessionDep, delivery: Annotated[ChannelDelivery, Depends()]
    ) -> None:
        self.session = session
        self.delivery = delivery

    async def notify(self, notice: Notice) -> None:
        """Add one row per channel to the caller's transaction. Does not commit or send."""
        await self.queue(notice)

    async def queue(self, notice: Notice) -> list[UUID]:
        """Do what `notify` does, and return the new rows' ids.

        An automatic reminder already added for that membership, day and channel is skipped.
        """
        if not notice.channels:
            return []
        rows = [build_row(notice, NotificationChannel(name)) for name in sorted(notice.channels)]
        statement = (
            insert(Notification)
            .values(rows)
            .on_conflict_do_nothing()
            .returning(Notification.id, Notification.channel)
        )
        added = (await self.session.execute(statement)).all()
        if added:
            changes = {"kind": notice.kind, "channels": [row.channel for row in added]}
            entry = AuditEntry(
                action="notification.create",
                target_type="users",
                target_id=notice.user_id,
                changes=changes,
            )
            record(self.session, entry)
        return [row.id for row in added]

    async def deliver_pending(self) -> int:
        """Send everything pending and return how many were sent. Call it after your commit.

        Commits after each message, so a crash repeats one message at most. Renewal reminders
        wait while it is before 8 AM or after 8 PM.
        """
        results = await self._deliver_each(None)
        return sum(result.is_sent for result in results)

    async def deliver(self, notification_ids: Collection[UUID]) -> list[DeliveryResult]:
        """Send only these pending rows. Commits as `deliver_pending` does."""
        return await self._deliver_each(notification_ids)

    async def _deliver_each(self, only_ids: Collection[UUID] | None) -> list[DeliveryResult]:
        results: list[DeliveryResult] = []
        while notification := await self._lock_next(only_ids):
            results.append(await self.delivery.deliver(notification))
            await self.session.commit()
        return results

    async def _lock_next(self, only_ids: Collection[UUID] | None) -> Notification | None:
        statement = select(Notification).where(Notification.status == "pending")
        if only_ids is not None:
            statement = statement.where(Notification.id.in_(only_ids))
        if not may_remind_at(manila_now()):
            statement = statement.where(Notification.kind != RENEWAL_REMINDER)
        statement = statement.order_by(Notification.created_at).limit(1)
        return await self.session.scalar(statement.with_for_update(skip_locked=True))
