from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import ConflictError
from app.core.security import CurrentUser, hash_password

from ..actions import IdentityAction
from ..password_policy import refuse_common_password
from ..schemas import PasswordChange, TokenPairRead
from ..token_issue import issue_token_pair
from ._password_checks import confirm_own_password
from .credentials import CredentialStoreDep


class OwnPasswordService:
    """The signed-in person's own password."""

    def __init__(
        self, session: SessionDep, user: CurrentUser, credentials: CredentialStoreDep
    ) -> None:
        self.session = session
        self.user = user
        self.credentials = credentials

    async def change(self, change: PasswordChange) -> TokenPairRead:
        """Change it, end every other session, and keep this device signed in with a new pair.

        Raises `InvalidValueError` for a wrong or a common password.
        """
        account = await confirm_own_password(
            self.session, self.user, change.current_password, "current_password"
        )
        refuse_common_password(change.new_password, "new_password")
        password_hash = await hash_password(change.new_password.get_secret_value())
        if not await self.credentials.set_password(account, password_hash):
            raise ConflictError("password_already_changed", "The password was just changed.")
        entry = AuditEntry(
            action=IdentityAction.CHANGE_PASSWORD, target_type="users", target_id=account.id
        )
        record(self.session, entry)
        await self.session.commit()
        return issue_token_pair(account.id, self.user.session_id, account.roles)
