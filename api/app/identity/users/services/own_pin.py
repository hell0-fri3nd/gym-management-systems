from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import InvalidValueError, NotFoundError
from app.core.security import CurrentUser, hash_password

from .._queries import find_user
from ..actions import IdentityAction
from ..models import User
from ..schemas import PinChange
from ._password_checks import confirm_own_password


class OwnPinService:
    """The signed-in person's own PIN."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def change(self, change: PinChange) -> None:
        """Set the first PIN, or change it with the password.

        Raises `InvalidValueError` for a wrong password, or none when a PIN is already set.
        A locked PIN stays locked until the person signs in with their password.
        """
        if change.password is not None:
            await confirm_own_password(self.session, self.user, change.password, "password")
        pin_hash = await hash_password(change.new_pin.get_secret_value())
        found = await find_user(self.session, User.id == self.user.id, for_update=True)
        if found is None or not found[0].is_active:
            raise NotFoundError("user_not_found", "Account not found.")
        # Checked under the lock: another device may have set a PIN since
        if found[0].pin_hash is not None and change.password is None:
            raise InvalidValueError(
                "password_required", "Enter your password to change your PIN.", "password"
            )
        found[0].pin_hash = pin_hash
        entry = AuditEntry(
            action=IdentityAction.CHANGE_PIN, target_type="users", target_id=self.user.id
        )
        record(self.session, entry)
        await self.session.commit()
