from uuid import UUID

from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.context import Actor
from app.core.exceptions import ConflictError
from app.core.security import Role

from .._queries import has_any_role
from .._writes import lock_admin_role
from ..models import User


async def refuse_losing_admin(session: AsyncSession, actor: Actor, admin_id: UUID) -> None:
    """Raise `ConflictError` when this Admin is the signed-in one, or the last who can sign in."""
    if admin_id == actor.id:
        raise ConflictError("own_admin_access", "Ask another Admin to change your own access.")
    await lock_admin_role(session)
    others = select(func.count()).where(
        User.id != admin_id,
        User.deleted_at.is_(None),
        User.is_active.is_(True),
        User.password_hash.is_not(None),
        has_any_role([Role.ADMIN]),
    )
    if not await session.scalar(others):
        raise ConflictError("last_admin", "At least one Admin must stay.")
