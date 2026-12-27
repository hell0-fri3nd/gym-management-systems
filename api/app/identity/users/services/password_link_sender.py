from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.core.audit import AuditEntry, Outcome, Severity, record_alone
from app.core.database import SessionDep
from app.core.messages import MessageChannel, MessageSenderDep, OutgoingMessage

from ..actions import IdentityAction
from ..password_links import create_password_link
from .credentials import CredentialStore


class PasswordLinkSender:
    """Texts a link to set a password. Call it after the account is committed."""

    def __init__(self, session: SessionDep, messages: MessageSenderDep) -> None:
        self.session = session
        self.messages = messages

    async def send(self, user_id: UUID) -> bool:
        """Say whether the link was sent. A failure is recorded and never raised."""
        failure = await self._send(user_id)
        await record_alone(
            AuditEntry(
                action=IdentityAction.SEND_PASSWORD_LINK,
                outcome=Outcome.FAILURE if failure else Outcome.SUCCESS,
                severity=Severity.WARNING if failure else Severity.INFO,
                reason=failure,
                target_type="users",
                target_id=user_id,
            )
        )
        return failure is None

    async def _send(self, user_id: UUID) -> str | None:
        account = await CredentialStore(self.session).get(user_id)
        # Sending can be slow: the connection goes back first
        await self.session.rollback()
        if account is None or not account.is_active:
            return "The account is turned off"
        if (link := create_password_link(account)) is None:
            return "PASSWORD_LINK_SECRET or WEB_URL is not set"
        message = OutgoingMessage(
            channel=MessageChannel.TEXT,
            recipient=account.contact_number,
            title="Set your password",
            body=f"Set your gym password here: {link} It works once and ends after 24 hours.",
        )
        return (await self.messages.send(message)).failure_reason


PasswordLinkSenderDep = Annotated[PasswordLinkSender, Depends()]
