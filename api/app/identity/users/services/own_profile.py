from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import NotFoundError
from app.core.security import CurrentUser

from .._queries import find_user
from .._writes import apply_changes, flush_unique
from ..actions import IdentityAction
from ..models import User
from ..schemas import ProfileRead, ProfileUpdate


class OwnProfileService:
    """The signed-in person's own profile."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def read(self) -> ProfileRead:
        """Return the profile. Raises `NotFoundError` when the account is gone."""
        return _to_read(*await self._find())

    async def update(self, change: ProfileUpdate) -> ProfileRead:
        """Change the fields sent. Raises `ConflictError` for a taken email or number."""
        user, roles = await self._find(for_update=True)
        if changes := apply_changes(user, change.model_dump(exclude_unset=True)):
            await flush_unique(self.session)
            entry = AuditEntry(
                action=IdentityAction.UPDATE_USER,
                target_type="users",
                target_id=user.id,
                target_label=user.name,
                changes=changes,
            )
            record(self.session, entry)
            await self.session.commit()
        return _to_read(user, roles)

    async def _find(self, *, for_update: bool = False) -> tuple[User, frozenset[str]]:
        found = await find_user(
            self.session,
            User.id == self.user.id,
            User.is_active.is_(True),
            for_update=for_update,
        )
        if found is None:
            raise NotFoundError("user_not_found", "Account not found.")
        return found


def _to_read(user: User, roles: frozenset[str]) -> ProfileRead:
    return ProfileRead(
        id=user.id,
        name=user.name,
        contact_number=user.contact_number,
        email=user.email,
        roles=sorted(roles),
        specialty=user.specialty,
        account_number=user.account_number,
        has_pin=user.pin_hash is not None,
    )
