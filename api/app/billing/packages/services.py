from app.core.database import SessionDep
from app.core.security import CurrentUser


class PackageService:
    """What the gym sells: day passes, memberships and coaching."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
