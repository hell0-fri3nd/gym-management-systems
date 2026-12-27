from app.core.database import SessionDep
from app.core.security import CurrentUser


class UserService:
    """Accounts: roles, passwords, PINs and each person's own profile."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
