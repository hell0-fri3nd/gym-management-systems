from app.core.database import SessionDep
from app.core.security import CurrentUser


class BodyMeasurementService:
    """The signed-in user's saved height and weight."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user
