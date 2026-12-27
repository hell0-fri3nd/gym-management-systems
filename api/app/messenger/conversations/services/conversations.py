from datetime import timedelta

from sqlalchemy import ColumnElement, func, select

from app.core.clock import at_manila
from app.core.database import SessionDep
from app.core.exceptions import InvalidValueError
from app.core.pagination import Page
from app.core.security import CurrentUser, Role, require_role

from ..models import MessengerConversation
from ..schemas import ConversationListParams, ConversationRead

SORTS = {
    None: MessengerConversation.last_message_at.desc(),
    "-last_message_at": MessengerConversation.last_message_at.desc(),
    "last_message_at": MessengerConversation.last_message_at.asc(),
}


class MessengerConversationService:
    """The conversations the assistant handled and those waiting for Staff."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def list_all(self, params: ConversationListParams) -> Page[ConversationRead]:
        """Return a page, the latest first. Raises `InvalidValueError` for an unknown sort."""
        require_role(self.user, Role.STAFF, Role.ADMIN)
        if params.sort not in SORTS:
            message = "Sort by last_message_at or -last_message_at."
            raise InvalidValueError("invalid_sort", message, "sort")
        filters = _build_filters(params)
        statement = (
            select(MessengerConversation)
            .where(*filters)
            .order_by(SORTS[params.sort], MessengerConversation.id)
            .offset(params.offset)
            .limit(params.size)
        )
        rows = (await self.session.scalars(statement)).all()
        count = select(func.count()).select_from(MessengerConversation).where(*filters)
        return Page(
            items=[ConversationRead.model_validate(row) for row in rows],
            page=params.page,
            size=params.size,
            total=await self.session.scalar(count) or 0,
        )


def _build_filters(params: ConversationListParams) -> list[ColumnElement[bool]]:
    filters: list[ColumnElement[bool]] = []
    if params.status is not None:
        filters.append(MessengerConversation.status == params.status)
    if params.day is not None:
        starts_at = at_manila(params.day)
        filters += [
            MessengerConversation.last_message_at >= starts_at,
            MessengerConversation.last_message_at < starts_at + timedelta(days=1),
        ]
    return filters
