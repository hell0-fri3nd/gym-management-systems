from app.core.database import SessionDep


class GymStatusService:
    """Whether the gym is open and how busy it is, for anyone."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session
