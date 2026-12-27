from app.core.database import SessionDep


class WebhookService:
    """Facebook's verification and the messages it sends."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session
