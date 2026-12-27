from datetime import datetime, timedelta
from uuid import UUID

from sqlalchemy import select

from app.core.audit import AuditEntry, record
from app.core.database import SessionDep

from ..models import MessengerConversation
from ..schemas import ConversationStatus

# The webhook gives only an id. The name needs a call to Facebook, which has no client yet
UNKNOWN_FIRST_NAME = "Someone"
# Facebook allows automatic replies for this long after the person's last message
REPLY_WINDOW = timedelta(hours=24)


class ConversationRecorder:
    """Keeps who wrote and who has to answer, never what was written. Does not commit.

    The caller holds the connection's lock. Facebook repeats and reorders its calls, so an
    event no newer than the last one recorded changes nothing.
    """

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def record_message(self, connection_id: UUID, sender_id: str, sent_at: datetime) -> None:
        """Record a person's message and hand the conversation to staff."""
        conversation = await self._find_latest(connection_id, sender_id)
        if conversation and sent_at <= conversation.last_message_at:
            return
        if conversation is None or _is_over(conversation, sent_at):
            conversation = MessengerConversation(
                messenger_connection_id=connection_id,
                sender_id=sender_id,
                first_name=UNKNOWN_FIRST_NAME,
            )
            self.session.add(conversation)
        conversation.status = ConversationStatus.WAITING_FOR_STAFF
        conversation.last_message_at = sent_at
        await self._record("messenger_conversation.receive", conversation)

    async def record_staff_reply(
        self, connection_id: UUID, sender_id: str, sent_at: datetime
    ) -> None:
        """Record that staff answered this person in the Page inbox."""
        conversation = await self._find_latest(connection_id, sender_id)
        if (
            conversation is None
            or conversation.status != ConversationStatus.WAITING_FOR_STAFF
            or sent_at < conversation.last_message_at
        ):
            return
        conversation.status = ConversationStatus.STAFF_REPLIED
        await self._record("messenger_conversation.staff_reply", conversation)

    async def _find_latest(
        self, connection_id: UUID, sender_id: str
    ) -> MessengerConversation | None:
        statement = (
            select(MessengerConversation)
            .where(
                MessengerConversation.messenger_connection_id == connection_id,
                MessengerConversation.sender_id == sender_id,
            )
            .order_by(MessengerConversation.last_message_at.desc())
            .limit(1)
        )
        return await self.session.scalar(statement)

    async def _record(self, action: str, conversation: MessengerConversation) -> None:
        await self.session.flush()
        entry = AuditEntry(
            action=action,
            target_type="messenger_conversations",
            target_id=conversation.id,
            changes={"status": conversation.status},
        )
        record(self.session, entry)


def _is_over(conversation: MessengerConversation, sent_at: datetime) -> bool:
    is_waiting = conversation.status == ConversationStatus.WAITING_FOR_STAFF
    return not is_waiting and sent_at - conversation.last_message_at > REPLY_WINDOW
