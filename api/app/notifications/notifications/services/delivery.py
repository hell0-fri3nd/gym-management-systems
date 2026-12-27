from dataclasses import dataclass
from typing import Annotated

from fastapi import Depends

from app.core.audit import AuditEntry, Outcome, Severity, record
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.messages import Delivery, MessageChannel, MessageSenderDep, OutgoingMessage
from app.identity.users import UserDirectory, UserSummary
from app.notifications.push_subscriptions import PushSubscriptionDirectory

from ..models import Notification
from ..reminder_hours import RENEWAL_REMINDER


@dataclass(frozen=True, slots=True)
class DeliveryResult:
    channel: str
    failure_reason: str | None

    @property
    def is_sent(self) -> bool:
        return self.failure_reason is None


class ChannelDelivery:
    """Sends one notification by its channel and records on it how that went."""

    def __init__(
        self,
        session: SessionDep,
        sender: MessageSenderDep,
        users: Annotated[UserDirectory, Depends()],
        phones: Annotated[PushSubscriptionDirectory, Depends()],
    ) -> None:
        self.session = session
        self.sender = sender
        self.users = users
        self.phones = phones

    async def deliver(self, notification: Notification) -> DeliveryResult:
        """Send the notification and set its status. Does not commit."""
        reason = (await self._send(notification)).failure_reason
        notification.status = "sent" if reason is None else "failed"
        notification.failure_reason = reason
        notification.sent_at = utc_now() if reason is None else None
        record(
            self.session,
            AuditEntry(
                action="notification.deliver",
                outcome=Outcome.SUCCESS if reason is None else Outcome.FAILURE,
                severity=Severity.INFO if reason is None else Severity.WARNING,
                reason=reason,
                target_type="notifications",
                target_id=notification.id,
                changes={"channel": notification.channel},
            ),
        )
        return DeliveryResult(notification.channel, reason)

    async def _send(self, notification: Notification) -> Delivery:
        if (user := await self.users.get(notification.user_id)) is None:
            return Delivery("The account no longer exists")
        if notification.kind == RENEWAL_REMINDER and user.reminders_stopped_at:
            return Delivery("The member stopped reminders")
        channel = MessageChannel(notification.channel)
        recipients = await self._recipients(user, channel)
        if not recipients:
            return Delivery(f"No {channel} address to send to")
        deliveries = [
            await self.sender.send(
                OutgoingMessage(channel, recipient, notification.title, notification.body)
            )
            for recipient in recipients
        ]
        # Reaching one of the person's phones is enough
        return next((delivery for delivery in deliveries if delivery.is_sent), deliveries[0])

    async def _recipients(self, user: UserSummary, channel: MessageChannel) -> list[str]:
        match channel:
            case MessageChannel.TEXT:
                return [user.contact_number]
            case MessageChannel.EMAIL:
                return [user.email] if user.email else []
            case MessageChannel.PUSH:
                return await self.phones.list_endpoints(user.id)
