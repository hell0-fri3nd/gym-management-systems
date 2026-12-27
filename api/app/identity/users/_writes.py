from collections.abc import Collection
from typing import Any
from uuid import UUID

from sqlalchemy import Uuid, delete, literal, select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.exc import IntegrityError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import ConflictError, InvalidValueError

from .models import Role, RoleUser, User

# The rest is personal data: the event says that it changed, not from what to what
FIELDS_SHOWN_IN_AUDIT = {"is_active", "specialty"}

TAKEN = {
    "uq_users_email": ("email_taken", "Another account already uses this email."),
    "uq_users_contact_number": (
        "contact_number_taken",
        "Another account already uses this contact number.",
    ),
}


async def flush_unique(session: AsyncSession) -> None:
    """Send the changes. Raises `ConflictError` when an email or contact number is taken."""
    try:
        await session.flush()
    except IntegrityError as error:
        for constraint, (code, message) in TAKEN.items():
            if constraint in str(error.orig):
                raise ConflictError(code, message) from error
        raise


async def insert_user(session: AsyncSession, user: User, roles: Collection[str]) -> None:
    """Add the user with their roles. Raises `ConflictError` like `flush_unique`."""
    session.add(user)
    await flush_unique(session)
    await replace_roles(session, user.id, roles)


async def replace_roles(session: AsyncSession, user_id: UUID, roles: Collection[str]) -> None:
    """Make these the user's only roles."""
    is_given = Role.name.in_([str(role) for role in roles])
    removed = delete(RoleUser).where(
        RoleUser.user_id == user_id, RoleUser.role_id.not_in(select(Role.id).where(is_given))
    )
    await session.execute(removed.execution_options(synchronize_session=False))
    given = select(Role.id, literal(user_id, Uuid())).where(is_given)
    await session.execute(
        insert(RoleUser).from_select(["role_id", "user_id"], given).on_conflict_do_nothing()
    )


def apply_changes(user: User, values: dict[str, Any]) -> dict[str, Any]:
    """Set the values that differ, and return them as the event's `changes`."""
    if user.account_number and "email" in values and values["email"] is None:
        raise InvalidValueError("email_required", "A member needs an email.", "email")
    changes: dict[str, Any] = {}
    for name, after in values.items():
        if (before := getattr(user, name)) == after:
            continue
        shown = name in FIELDS_SHOWN_IN_AUDIT
        changes[name] = {"before": before, "after": after} if shown else {"changed": True}
        setattr(user, name, after)
    return changes


async def lock_admin_role(session: AsyncSession) -> None:
    """Make changes to who is an Admin wait for each other, until this transaction ends."""
    await session.execute(
        select(Role.id).where(Role.name == "admin").with_for_update(key_share=True)
    )
