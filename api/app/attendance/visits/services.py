from app.core.database import SessionDep
from app.core.security import CurrentUser


class VisitService:
    """Check-ins and check-outs, read from and recorded as `visit.*` audit events."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
