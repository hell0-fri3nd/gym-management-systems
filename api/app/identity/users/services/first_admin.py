from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.audit import AuditEntry, record
from app.core.clock import utc_now
from app.core.exceptions import ConflictError
from app.core.security import Role, hash_password

from .._queries import has_any_role
from .._writes import insert_user, lock_admin_role
from ..actions import IdentityAction
from ..models import User
from ..schemas import NewAdmin


class FirstAdminService:
    """Creates the first Admin, from the command line only."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def refuse_when_admin_exists(self) -> None:
        """Raise `ConflictError` when there is an Admin, turned off or not."""
        statement = select(User.id).where(User.deleted_at.is_(None), has_any_role([Role.ADMIN]))
        if (await self.session.scalars(statement.limit(1))).first():
            raise ConflictError("admin_exists", "An Admin already exists. Sign in as them.")

    async def create(self, new: NewAdmin) -> None:
        """Create the Admin with a password. Raises `ConflictError` when one exists."""
        password_hash = await hash_password(new.password.get_secret_value())
        await lock_admin_role(self.session)
        await self.refuse_when_admin_exists()
        user = User(
            **new.model_dump(exclude={"password"}),
            password_hash=password_hash,
            password_changed_at=utc_now(),
        )
        await insert_user(self.session, user, [Role.ADMIN])
        entry = AuditEntry(
            action=IdentityAction.CREATE_USER,
            target_type="users",
            target_id=user.id,
            target_label=user.name,
            changes={"roles": {"before": [], "after": [Role.ADMIN]}},
        )
        record(self.session, entry)
        await self.session.commit()
