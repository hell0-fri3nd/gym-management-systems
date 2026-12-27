from app.core.database import SessionDep
from app.core.security import CurrentUser


class CoachService:
    """Coaches and the times they are open for sessions."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
