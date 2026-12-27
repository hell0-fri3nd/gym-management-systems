from dataclasses import dataclass
from datetime import datetime
from typing import Any
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.audit import SERVICE, AuditEntry
from app.core.config import get_settings, get_version
from app.core.models import AuditEvent
from app.core.security import Role


@dataclass(frozen=True, slots=True)
class Actor:
    """Who did it. `id` and `role` are None when nobody was signed in."""

    type: str
    source: str = "api"
    id: UUID | None = None
    role: Role | None = None

    @classmethod
    def user(cls, user_id: UUID, role: Role) -> "Actor":
        return cls("user", id=user_id, role=role)


ANONYMOUS = Actor("anonymous")
SYSTEM = Actor("system", source="job")


def record_at(session: AsyncSession, moment: datetime, actor: Actor, entry: AuditEntry) -> None:
    """Add an event of the past. `core/audit.py` can only record what happens now."""
    event = AuditEvent(
        occurred_at=moment,
        action=entry.action,
        outcome=entry.outcome,
        severity=entry.severity,
        target_type=entry.target_type,
        target_id=entry.target_id,
        target_label=entry.target_label,
        changes=entry.changes,
        actor_type=actor.type,
        actor_id=actor.id,
        actor_role=actor.role.value if actor.role else None,
        source=actor.source,
        service=SERVICE,
        version=get_version(),
        environment=get_settings().environment,
    )
    session.add(event)


def stamps(moment: datetime, user_id: UUID) -> dict[str, Any]:
    """Return the audit columns of a row this person saved at this moment."""
    return {
        "created_at": moment,
        "created_by": user_id,
        "updated_at": moment,
        "updated_by": user_id,
    }


def created(**values: Any) -> dict[str, Any]:
    """Return the `changes` of an event that creates something."""
    return {name: {"before": None, "after": value} for name, value in values.items()}
