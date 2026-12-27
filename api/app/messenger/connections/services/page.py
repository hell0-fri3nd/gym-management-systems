from typing import Annotated

from fastapi import Depends
from sqlalchemy.exc import IntegrityError

from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import ConflictError
from app.core.security import CurrentUser, Role, require_role
from app.identity.users import PasswordConfirmation

from ..models import MessengerConnection
from ..schemas import (
    MessengerConnectionCreate,
    MessengerConnectionDelete,
    MessengerConnectionRead,
)
from ._shared import TARGET, lock_connection, not_connected, require_connection


class PageConnectionService:
    """Connects and disconnects the gym's one Facebook Page."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        password: Annotated[PasswordConfirmation, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.password = password

    async def connect(self, data: MessengerConnectionCreate) -> MessengerConnectionRead:
        """Connect a Page, turned off until tested. Settings from an earlier Page are kept.

        Raises `ConflictError` when a Page is connected already.
        """
        require_role(self.user, Role.ADMIN)
        connection = await lock_connection(self.session)
        if connection is None:
            connection = MessengerConnection(first_message=_first_message(data.page_name))
            self.session.add(connection)
        elif connection.is_connected:
            raise _already_connected()
        elif connection.first_message == _first_message(connection.page_name):
            # Never edited, so it follows the new Page's name
            connection.first_message = _first_message(data.page_name)
        connection.page_id = data.page_id
        connection.page_name = data.page_name
        connection.token_reference = data.token_reference
        connection.is_enabled = False
        connection.last_tested_at = None
        try:
            await self.session.flush()
        except IntegrityError as error:
            raise _already_connected() from error
        # Read the defaults the database filled in
        await self.session.refresh(connection)
        self._record("messenger_connection.connect", connection)
        await self.session.commit()
        return MessengerConnectionRead.model_validate(connection)

    async def disconnect(self, data: MessengerConnectionDelete) -> None:
        """Disconnect the Page and stop the assistant. The row stays, with its conversations.

        Raises `NotFoundError` when no Page is connected, and `InvalidValueError` for a wrong
        password.
        """
        require_role(self.user, Role.ADMIN)
        await self.password.confirm_own_admin(data.password)
        connection = await require_connection(self.session)
        if not connection.is_connected:
            raise not_connected()
        connection.token_reference = None
        connection.is_enabled = False
        self._record("messenger_connection.disconnect", connection)
        await self.session.commit()

    def _record(self, action: str, connection: MessengerConnection) -> None:
        entry = AuditEntry(
            action=action,
            target_type=TARGET,
            target_id=connection.id,
            target_label=connection.page_name,
            changes={"page_id": connection.page_id, "token_reference": "changed"},
        )
        record(self.session, entry)


def _first_message(page_name: str) -> str:
    return (
        f"Hi! This is {page_name}'s auto-reply. Ask me about prices, opening hours or how busy"
        ' it is. Type "staff" anytime to talk to a person.'
    )


def _already_connected() -> ConflictError:
    return ConflictError("messenger_already_connected", "Disconnect the current Page first.")
