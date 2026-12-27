from uuid import UUID

from pydantic import SecretStr

from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.security import CurrentUser, Role, has_role, require_role, verify_password

from ..actions import IdentityAction
from ._password_checks import (
    confirm_own_password,
    enforce_password_tries,
    record_wrong_password,
)
from .credentials import CredentialStore

FIELD = "password"


class PasswordConfirmation:
    """Asks for a password again before something sensitive. Does not commit."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def confirm_own_admin(self, password: SecretStr) -> UUID:
        """Return the signed-in Admin's id. Raises `InvalidValueError` for a wrong password."""
        require_role(self.user, Role.ADMIN)
        account = await confirm_own_password(self.session, self.user, password, FIELD)
        if Role.ADMIN not in account.roles:
            raise await record_wrong_password(FIELD)
        return self._accept(account.id)

    async def confirm_any_admin(self, password: SecretStr) -> UUID:
        """Return whose password it is: the signed-in Admin's own, or for Staff any Admin's.

        Raises `InvalidValueError` for a wrong password.
        """
        require_role(self.user, Role.ADMIN, Role.STAFF)
        if has_role(self.user, Role.ADMIN):
            return await self.confirm_own_admin(password)
        await enforce_password_tries(self.session, self.user)
        for admin in await CredentialStore(self.session).list_active_admins():
            if await verify_password(password.get_secret_value(), admin.password_hash):
                return self._accept(admin.id)
        raise await record_wrong_password(FIELD)

    def _accept(self, admin_id: UUID) -> UUID:
        entry = AuditEntry(
            action=IdentityAction.CONFIRM_PASSWORD, target_type="users", target_id=admin_id
        )
        record(self.session, entry)
        return admin_id
