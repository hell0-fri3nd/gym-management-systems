from app.core.database import SessionDep
from app.core.security import CurrentUser


class AuditEventService:
    """The activity log, read only."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
