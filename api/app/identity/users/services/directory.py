from collections.abc import Collection
from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import ColumnElement

from app.core.database import SessionDep
from app.core.security import Role

from .._queries import has_any_role, matches_text, select_users
from ..models import User
from ..values import UserSummary


class UserDirectory:
    """Finds people for other resources and domains. Never returns a deleted one."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def get(self, user_id: UUID) -> UserSummary | None:
        """Return the person, turned off or not, or None."""
        return next(iter(await self._list(User.id == user_id)), None)

    async def get_many(self, user_ids: Collection[UUID]) -> dict[UUID, UserSummary]:
        """Return the people found, by id."""
        if not user_ids:
            return {}
        return {user.id: user for user in await self._list(User.id.in_(set(user_ids)))}

    async def find_by_contact_number(self, contact_number: str) -> UserSummary | None:
        """Return whose contact number this is, or None."""
        return next(iter(await self._list(User.contact_number == contact_number)), None)

    async def search_members(self, text: str, limit: int = 20) -> list[UserSummary]:
        """Find members by part of their name, contact number or account number."""
        if not text.strip():
            return []
        return await self._list(
            User.account_number.is_not(None), matches_text(text), limit=limit
        )

    async def list_with_role(self, role: Role, *, only_active: bool = True) -> list[UserSummary]:
        """Return everyone with the role, by name."""
        matches = [has_any_role([role])]
        if only_active:
            matches.append(User.is_active.is_(True))
        return await self._list(*matches)

    async def _list(
        self, *matches: ColumnElement[bool], limit: int | None = None
    ) -> list[UserSummary]:
        statement = select_users().where(*matches).order_by(User.name, User.id).limit(limit)
        rows = (await self.session.execute(statement)).all()
        return [_to_summary(user, roles) for user, roles in rows]


def _to_summary(user: User, roles: list[str] | None) -> UserSummary:
    return UserSummary(
        id=user.id,
        name=user.name,
        email=user.email,
        contact_number=user.contact_number,
        account_number=user.account_number,
        specialty=user.specialty,
        is_active=user.is_active,
        roles=frozenset(roles or ()),
        reminders_stopped_at=user.reminders_stopped_at,
        last_seen_at=user.last_seen_at,
        created_at=user.created_at,
    )


UserDirectoryDep = Annotated[UserDirectory, Depends()]
