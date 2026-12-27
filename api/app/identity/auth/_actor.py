from collections.abc import Collection
from uuid import UUID

from app.core.context import Actor, request_context


def set_request_actor(user_id: UUID, session_id: UUID, roles: Collection[str]) -> None:
    """Name the person once they are proven, so the audit log says who and which session."""
    if context := request_context.get():
        context.actor = Actor(id=user_id, session_id=session_id, roles=frozenset(roles))
