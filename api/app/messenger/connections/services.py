from app.core.database import SessionDep
from app.core.security import CurrentUser


class MessengerConnectionService:
    """The one connected Facebook Page and its assistant's settings."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
