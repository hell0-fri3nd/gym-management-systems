from app.core.audit import AuditEntry, record
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.security import CurrentUser, Role, require_role
from app.messenger.assistant import AssistantServiceDep, AssistantTopic

from ..models import MessengerConnection
from ..schemas import AssistantTestCreate, AssistantTestRead
from ._shared import TARGET, not_connected, require_connection


class AssistantTestService:
    """Lets the Admin see an answer before the assistant is turned on."""

    def __init__(
        self, session: SessionDep, user: CurrentUser, assistant: AssistantServiceDep
    ) -> None:
        self.session = session
        self.user = user
        self.assistant = assistant

    async def run(self, data: AssistantTestCreate) -> AssistantTestRead:
        """Return the answer to a topic and remember the test. Nothing is sent to Facebook."""
        require_role(self.user, Role.ADMIN)
        connection = await require_connection(self.session)
        if not connection.is_connected:
            raise not_connected()
        reply = await self.assistant.answer(data.topic, _allowed_topics(connection))
        connection.last_tested_at = utc_now()
        entry = AuditEntry(
            action="messenger_connection.test",
            target_type=TARGET,
            target_id=connection.id,
            target_label=connection.page_name,
            changes={"topic": data.topic.value},
        )
        record(self.session, entry)
        await self.session.commit()
        return AssistantTestRead(
            first_message=connection.first_message,
            reply=reply.text,
            is_handed_to_staff=reply.is_handed_to_staff,
        )


def _allowed_topics(connection: MessengerConnection) -> frozenset[AssistantTopic]:
    is_allowed = {
        AssistantTopic.OPENING_HOURS: connection.can_answer_opening_hours,
        AssistantTopic.PRICES: connection.can_answer_prices,
        AssistantTopic.HOW_BUSY: connection.can_answer_how_busy,
        AssistantTopic.COACHING_TIMES: connection.can_answer_coaching_times,
        AssistantTopic.SIGN_UP: connection.can_answer_sign_up,
    }
    return frozenset(topic for topic, is_on in is_allowed.items() if is_on)
