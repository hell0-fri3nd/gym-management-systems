from uuid import UUID

from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import NotFoundError
from app.core.security import CurrentUser, Role, require_role

from .._queries import find_user
from ..actions import IdentityAction
from ..models import User
from ..schemas import AccountRead
from ._account_reads import to_account_read


class PinResetService:
    """Clears a forgotten PIN."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def reset(self, account_id: UUID) -> AccountRead:
        """Remove the PIN, so the person sets a new one with their password.

        Raises `NotFoundError`.
        """
        require_role(self.user, Role.ADMIN)
        found = await find_user(self.session, User.id == account_id, for_update=True)
        if found is None:
            raise NotFoundError("user_not_found", "Account not found.")
        user, roles = found
        user.pin_hash = None
        entry = AuditEntry(
            action=IdentityAction.RESET_PIN,
            target_type="users",
            target_id=user.id,
            target_label=user.name,
        )
        record(self.session, entry)
        await self.session.commit()
        return to_account_read(user, roles)
