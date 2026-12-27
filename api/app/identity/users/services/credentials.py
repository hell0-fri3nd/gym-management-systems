from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import func, update

from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.security import Role

from .._queries import find_user, has_any_role, select_users
from ..models import User
from ..values import UserCredentials


class CredentialStore:
    """Reads and writes what signing in checks. Does not commit. For `identity` only."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def get(self, user_id: UUID, *, for_update: bool = False) -> UserCredentials | None:
        """Return the account, locked until the transaction ends when `for_update`."""
        found = await find_user(self.session, User.id == user_id, for_update=for_update)
        return _to_credentials(*found) if found else None

    async def find_by_identifier(self, identifier: str) -> UserCredentials | None:
        """Find an account by its lowercase email or its contact number."""
        column = User.email if "@" in identifier else User.contact_number
        found = await find_user(self.session, column == identifier)
        return _to_credentials(*found) if found else None

    async def list_active_admins(self) -> list[UserCredentials]:
        """Return every Admin who can sign in."""
        statement = select_users().where(User.is_active.is_(True), has_any_role([Role.ADMIN]))
        rows = (await self.session.execute(statement)).all()
        return [_to_credentials(user, frozenset(roles or ())) for user, roles in rows]

    async def mark_seen(self, user_id: UUID) -> None:
        """Set `last_seen_at`. It is not an edit, so who last edited the row stays."""
        await self.session.execute(
            update(User)
            .where(User.id == user_id)
            .values(
                last_seen_at=func.now(), updated_at=User.updated_at, updated_by=User.updated_by
            )
            .execution_options(synchronize_session=False)
        )

    async def set_password(self, checked: UserCredentials, password_hash: str) -> bool:
        """Save a password. False when it was changed since `checked` was read."""
        result = await self.session.execute(
            update(User)
            .where(
                User.id == checked.id,
                User.is_active.is_(True),
                User.password_changed_at.is_not_distinct_from(checked.password_changed_at),
            )
            .values(
                password_hash=password_hash,
                password_changed_at=utc_now(),
                updated_by=checked.id,
            )
            .execution_options(synchronize_session=False)
        )
        return result.rowcount == 1


def _to_credentials(user: User, roles: frozenset[str]) -> UserCredentials:
    return UserCredentials(
        id=user.id,
        name=user.name,
        email=user.email,
        contact_number=user.contact_number,
        roles=roles,
        is_active=user.is_active,
        password_hash=user.password_hash,
        password_changed_at=user.password_changed_at,
        pin_hash=user.pin_hash,
        sessions_ended_at=user.sessions_ended_at,
    )


CredentialStoreDep = Annotated[CredentialStore, Depends()]
