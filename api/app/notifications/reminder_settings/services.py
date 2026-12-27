from app.core.database import SessionDep
from app.core.security import CurrentUser


class ReminderSettingService:
    """The one set of renewal reminder settings."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
