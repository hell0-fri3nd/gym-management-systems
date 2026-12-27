from typing import Annotated
from uuid import UUID

from fastapi import Depends
from pydantic import ValidationError

from app.core.audit import AuditEntry, Outcome, Severity, record_alone
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.messenger.connections import MessengerConnectionDirectoryDep
from app.messenger.conversations import ConversationRecorderDep

from ..schemas import MessagingEvent, WebhookPayload, WebhookReceipt
from .signature import WebhookSignature


class WebhookService:
    """The messages Facebook sends. Each one is handed to staff: the assistant cannot read yet."""

    def __init__(
        self,
        session: SessionDep,
        signature: Annotated[WebhookSignature, Depends()],
        connections: MessengerConnectionDirectoryDep,
        conversations: ConversationRecorderDep,
    ) -> None:
        self.session = session
        self.signature = signature
        self.connections = connections
        self.conversations = conversations

    async def receive(self, body: bytes, signature: str | None) -> WebhookReceipt:
        """Record who wrote, never what. Raises `PermissionDeniedError` for a wrong signature.

        A repeated call changes nothing, and events for another Page are ignored.
        """
        await self.signature.verify_body(body, signature)
        try:
            payload = WebhookPayload.model_validate_json(body)
        except ValidationError:
            # Accepted all the same: Facebook would send it again and it would fail again.
            # The error itself holds message text, so it goes nowhere
            await record_alone(
                AuditEntry(
                    action="messenger_webhook.receive",
                    outcome=Outcome.FAILURE,
                    severity=Severity.WARNING,
                    reason="unknown_payload",
                )
            )
            return WebhookReceipt()
        for entry in payload.entry:
            if entry.messaging and (page := await self.connections.lock_page(entry.id)):
                for event in entry.messaging:
                    await self._record(page, event)
        await self.session.commit()
        return WebhookReceipt()

    async def _record(self, connection_id: UUID, event: MessagingEvent) -> None:
        if event.sent_at is None:
            return
        # A time in the future would make every later message look old
        sent_at = min(event.sent_at, utc_now())
        if event.message and event.message.is_echo:
            # The API sends nothing itself yet, so whatever the Page sent is from staff
            if event.recipient:
                await self.conversations.record_staff_reply(
                    connection_id, event.recipient.id, sent_at
                )
        elif event.sender and (event.message or event.postback is not None):
            await self.conversations.record_message(connection_id, event.sender.id, sent_at)
