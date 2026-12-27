from app.core.database import SessionDep
from app.core.security import CurrentUser


class NotificationService:
    """The bell: list a person's notices, mark them read and dismiss them."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
