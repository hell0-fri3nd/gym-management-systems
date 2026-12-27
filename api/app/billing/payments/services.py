from app.core.database import SessionDep
from app.core.security import CurrentUser


class PaymentService:
    """Payments taken at the desk, and their cancellation."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
