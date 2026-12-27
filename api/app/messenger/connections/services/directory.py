from uuid import UUID

from app.core.database import SessionDep

from ._shared import lock_connection


class MessengerConnectionDirectory:
    """Says which Page is connected, for the webhook."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def lock_page(self, page_id: str) -> UUID | None:
        """Return the connection's id, or None when this Page is not the connected one.

        Locks the row until the caller's transaction ends, so two webhook calls at once
        do not both start a conversation with the same person.
        """
        connection = await lock_connection(self.session)
        if connection is None or not connection.is_connected or connection.page_id != page_id:
            return None
        return connection.id
