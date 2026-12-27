from app.core.database import SessionDep
from app.core.security import CurrentUser


class MessengerConversationService:
    """The conversations the assistant handled and those waiting for Staff."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
