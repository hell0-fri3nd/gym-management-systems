import re
from collections.abc import Collection

from sqlalchemy import ColumnElement, Select, func, or_, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import InstrumentedAttribute

from app.core.exceptions import InvalidValueError

from .models import Role, RoleUser, User

_role_names = (
    select(func.array_agg(Role.name))
    .select_from(Role)
    .join(RoleUser, RoleUser.role_id == Role.id)
    .where(RoleUser.user_id == User.id)
    .correlate(User)
    .scalar_subquery()
)


def select_users() -> Select[tuple[User, list[str] | None]]:
    """Select every user that is not deleted, each with the names of their roles."""
    # Rows already in the session are read again, so a lock never returns old values
    return (
        select(User, _role_names)
        .where(User.deleted_at.is_(None))
        .execution_options(populate_existing=True)
    )


async def find_user(
    session: AsyncSession, *matches: ColumnElement[bool], for_update: bool = False
) -> tuple[User, frozenset[str]] | None:
    """Return the one matching user and their roles, or None."""
    statement = select_users().where(*matches)
    if for_update:
        statement = statement.with_for_update(of=User)
    if (row := (await session.execute(statement)).first()) is None:
        return None
    user, roles = row
    return user, frozenset(roles or ())


def has_any_role(roles: Collection[str]) -> ColumnElement[bool]:
    """Match the users who have at least one of the roles."""
    return User.id.in_(
        select(RoleUser.user_id)
        .join(Role, Role.id == RoleUser.role_id)
        .where(Role.name.in_([str(role) for role in roles]))
    )


def matches_text(text: str) -> ColumnElement[bool]:
    """Match part of a name, a contact number or an account number."""
    # Backslash is PostgreSQL's own escape character in LIKE
    escaped = re.sub(r"([\\%_])", r"\\\1", text.strip())
    number = re.sub(r"[\s-]", "", escaped)
    matches = [
        User.name.ilike(f"%{escaped}%"),
        User.account_number.ilike(f"%{escaped}%"),
    ]
    # An empty number would match everyone
    if number:
        matches.append(User.contact_number.like(f"%{number}%"))
    return or_(*matches)


def order_users(sort: str | None, allowed: dict[str, InstrumentedAttribute]) -> list[ColumnElement]:
    """Return the ORDER BY for a `sort` value. Raises `InvalidValueError` for another field."""
    field = (sort or "name").removeprefix("-")
    if (column := allowed.get(field)) is None:
        raise InvalidValueError("invalid_sort", f"Sort by {', '.join(allowed)}.", "sort")
    is_descending = bool(sort) and sort.startswith("-")
    return [(column.desc() if is_descending else column.asc()).nulls_last(), User.id.asc()]
