from app.core.database import SessionDep
from app.core.security import CurrentUser


class PushSubscriptionService:
    """The phones a person allows to receive alerts."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
