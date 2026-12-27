from datetime import timedelta

from fastapi import BackgroundTasks

from app.core.audit import AuditEntry, Outcome, record_alone
from app.core.database import SessionDep, get_sessionmaker
from app.core.messages import MessageSender, MessageSenderDep
from app.core.models import AuditEvent
from app.core.rate_limit import RateLimit, from_this_client
from app.identity.users import (
    CredentialStore,
    IdentityAction,
    PasswordLinkSender,
    enforce_audited_limit,
)

from .._identifiers import hash_identifier, is_about_identifier, normalize_identifier
from ..schemas import PasswordLinkCreate

WINDOW = timedelta(hours=1)
ACCOUNT_LIMIT = RateLimit(IdentityAction.REQUEST_PASSWORD_LINK, 3, WINDOW)
CLIENT_LIMIT = RateLimit(IdentityAction.REQUEST_PASSWORD_LINK, 30, WINDOW)


class PasswordLinkRequestService:
    """Takes a request for a set-password link."""

    def __init__(
        self, session: SessionDep, messages: MessageSenderDep, background: BackgroundTasks
    ) -> None:
        self.session = session
        self.messages = messages
        self.background = background

    async def request(self, wanted: PasswordLinkCreate) -> None:
        """Send the link after the answer, so neither its words nor its time tell who exists."""
        identifier = normalize_identifier(wanted.identifier)
        identifier_hash = hash_identifier(identifier)
        is_accepted = AuditEvent.outcome == Outcome.SUCCESS
        await enforce_audited_limit(
            self.session, ACCOUNT_LIMIT, is_accepted, is_about_identifier(identifier_hash)
        )
        await enforce_audited_limit(self.session, CLIENT_LIMIT, is_accepted, from_this_client())
        await self.session.rollback()
        await record_alone(
            AuditEntry(
                action=IdentityAction.REQUEST_PASSWORD_LINK,
                changes={"identifier_hash": identifier_hash},
            )
        )
        self.background.add_task(_send_link, identifier, self.messages)


async def _send_link(identifier: str, messages: MessageSender) -> None:
    # The request's session is closed by now
    async with get_sessionmaker()() as session:
        account = await CredentialStore(session).find_by_identifier(identifier)
        if account and account.is_active:
            await PasswordLinkSender(session, messages).send(account.id)
