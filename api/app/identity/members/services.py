from app.core.database import SessionDep
from app.core.security import CurrentUser


class MemberService:
    """Member profiles: registering, finding and updating members."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
