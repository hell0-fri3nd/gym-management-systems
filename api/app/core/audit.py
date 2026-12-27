import hashlib
from dataclasses import dataclass
from enum import StrEnum
from typing import Any
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.config import get_settings, get_version
from app.core.context import RequestContext, request_context
from app.core.database import get_sessionmaker
from app.core.models import AuditEvent

SERVICE = "gym-management-api"


class Outcome(StrEnum):
    SUCCESS = "success"
    FAILURE = "failure"
    DENIED = "denied"


class Severity(StrEnum):
    INFO = "info"
    WARNING = "warning"
    ERROR = "error"
    CRITICAL = "critical"


@dataclass(frozen=True, slots=True, kw_only=True)
class AuditEntry:
    """What happened. Who, when and where are added from the request."""

    action: str
    outcome: Outcome = Outcome.SUCCESS
    severity: Severity = Severity.INFO
    reason: str | None = None
    target_type: str | None = None
    target_id: UUID | None = None
    target_label: str | None = None
    changes: dict[str, Any] | None = None


def record(session: AsyncSession, entry: AuditEntry) -> None:
    """Add the event to the caller's transaction, so it commits with the change it describes."""
    session.add(_build_event(entry))


async def record_alone(entry: AuditEntry) -> None:
    """Commit a failed or denied event by itself, so the caller's rollback does not erase it."""
    async with get_sessionmaker().begin() as session:
        session.add(_build_event(entry))


def _build_event(entry: AuditEntry) -> AuditEvent:
    context = request_context.get()
    return AuditEvent(
        action=entry.action,
        outcome=entry.outcome,
        severity=entry.severity,
        reason=entry.reason,
        target_type=entry.target_type,
        target_id=entry.target_id,
        target_label=entry.target_label,
        changes=entry.changes,
        service=SERVICE,
        version=get_version(),
        environment=get_settings().environment,
        **(_request_columns(context) if context else {"actor_type": "system", "source": "job"}),
    )


def _request_columns(context: RequestContext) -> dict[str, Any]:
    columns: dict[str, Any] = {
        "actor_type": "anonymous",
        "source": "api",
        "source_ip": context.source_ip,
        "user_agent": context.user_agent,
        "request_id": context.request_id,
        "http_method": context.method,
        "http_path": context.path,
    }
    if (actor := context.actor) is None:
        return columns
    return columns | {
        "actor_type": "user",
        "actor_id": actor.id,
        "actor_role": ",".join(sorted(actor.roles))[:32] or None,
        "session_hash": hashlib.sha256(str(actor.session_id).encode()).hexdigest(),
    }
