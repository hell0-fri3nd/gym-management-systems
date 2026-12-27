from sqlalchemy import select

from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import ConflictError
from app.core.security import CurrentUser, Role, require_role

from ..models import MessengerConnection
from ..schemas import MessengerConnectionRead, MessengerConnectionUpdate
from ._shared import TARGET, not_connected, require_connection


class MessengerConnectionService:
    """The one connected Facebook Page and its assistant's settings."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def read(self) -> MessengerConnectionRead:
        """Return the Page and settings. Raises `NotFoundError` before the first Page."""
        require_role(self.user, Role.ADMIN)
        if (connection := await self.session.scalar(select(MessengerConnection))) is None:
            raise not_connected()
        return MessengerConnectionRead.model_validate(connection)

    async def update(self, data: MessengerConnectionUpdate) -> MessengerConnectionRead:
        """Change the settings that were sent.

        Raises `ConflictError` when turning on the assistant before a Page is connected and tested.
        """
        require_role(self.user, Role.ADMIN)
        connection = await require_connection(self.session)
        if data.is_enabled and not connection.is_connected:
            raise ConflictError("messenger_not_connected", "Connect a Facebook Page first.")
        if data.is_enabled and connection.last_tested_at is None:
            raise ConflictError("messenger_not_tested", "Test the assistant before turning it on.")
        changes = {
            name: {"before": before, "after": after}
            for name, after in data.model_dump(mode="json", exclude_none=True).items()
            if (before := getattr(connection, name)) != after
        }
        for name, change in changes.items():
            setattr(connection, name, change["after"])
        if changes:
            entry = AuditEntry(
                action="messenger_connection.update",
                target_type=TARGET,
                target_id=connection.id,
                target_label=connection.page_name,
                changes=changes,
            )
            record(self.session, entry)
        await self.session.commit()
        return MessengerConnectionRead.model_validate(connection)
