from datetime import timedelta
from typing import Annotated

from fastapi import Depends

from app.core.audit import AuditEntry, Outcome, record
from app.core.clock import manila_today
from app.core.database import SessionDep
from app.core.exceptions import NotFoundError
from app.core.messages import MessageChannel, MessageSenderDep, OutgoingMessage
from app.core.models import AuditEvent
from app.core.rate_limit import RateLimit, enforce_rate_limit
from app.core.security import CurrentUser, Role, require_role
from app.identity.users import UserDirectory

from ..placeholders import fill_message
from ..schemas import ReminderTestRead
from ._shared import TARGET
from .directory import ReminderSettingDirectory

# Every text costs money
TEST_LIMIT = RateLimit("reminder_settings.test", 5, timedelta(hours=1))


class ReminderSample:
    """Sends the saved reminder message to the Admin's own number, to see how it reads."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        sender: MessageSenderDep,
        users: Annotated[UserDirectory, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.sender = sender
        self.users = users

    async def send(self) -> ReminderTestRead:
        """Text the sample and return how it went. Raises `RateLimitedError` after 5 in an hour."""
        require_role(self.user, Role.ADMIN)
        await enforce_rate_limit(self.session, TEST_LIMIT, AuditEvent.actor_id == self.user.id)
        if (admin := await self.users.get(self.user.id)) is None:
            raise NotFoundError("user_not_found", "Your account was not found.")
        settings = await ReminderSettingDirectory(self.session).get()
        ends_on = manila_today() + timedelta(days=7)
        text = fill_message(
            settings.message, name=admin.name, package_name="Monthly", ends_on=ends_on
        )
        delivery = await self.sender.send(
            OutgoingMessage(MessageChannel.TEXT, admin.contact_number, "Renewal reminder", text)
        )
        entry = AuditEntry(
            action=TEST_LIMIT.action,
            outcome=Outcome.SUCCESS if delivery.is_sent else Outcome.FAILURE,
            reason=delivery.failure_reason,
            target_type=TARGET,
        )
        record(self.session, entry)
        await self.session.commit()
        return ReminderTestRead(
            message=text, is_sent=delivery.is_sent, failure_reason=delivery.failure_reason
        )
