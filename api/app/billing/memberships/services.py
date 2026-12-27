from app.core.database import SessionDep
from app.core.security import CurrentUser


class MembershipService:
    """The memberships members bought, and their renewal."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
