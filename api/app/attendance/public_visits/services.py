from app.core.database import SessionDep


class PublicVisitService:
    """Check-in and check-out requests from the public form, with nobody signed in."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session
