from app.core.database import SessionDep
from app.core.security import CurrentUser


class CoachingPackService:
    """The coaching sessions members bought, each pack with one coach."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
