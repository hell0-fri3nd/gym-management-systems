from app.core.database import SessionDep


class GuestService:
    """Walk-ins without an account. The public form uses it too, so it takes no user."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session
