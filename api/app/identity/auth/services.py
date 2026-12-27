from app.core.database import SessionDep


class AuthService:
    """Signs people in, renews their tokens and signs them out."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session
