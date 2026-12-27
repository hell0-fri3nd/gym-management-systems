from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import datetime
from typing import Any
from uuid import UUID

from app.core.audit import AuditEntry, Outcome, Severity, record_alone
from app.core.clock import MANILA
from app.core.exceptions import ConflictError, NotFoundError

SESSIONS_TABLE = "coaching_sessions"


@asynccontextmanager
async def audit_refusal(
    action: str, target_id: UUID, target_type: str = SESSIONS_TABLE
) -> AsyncIterator[None]:
    """Record a refused action by itself, then let its error continue."""
    try:
        yield
    except (ConflictError, NotFoundError) as error:
        is_denied = isinstance(error, NotFoundError)
        await record_alone(
            AuditEntry(
                action=action,
                outcome=Outcome.DENIED if is_denied else Outcome.FAILURE,
                severity=Severity.WARNING,
                reason=error.code,
                target_type=target_type,
                target_id=target_id,
            )
        )
        raise


def status_entry(action: str, session_id: UUID, changes: dict[str, Any]) -> AuditEntry:
    """Describe a change to one session."""
    return AuditEntry(
        action=action, target_type=SESSIONS_TABLE, target_id=session_id, changes=changes
    )


def format_time(moment: datetime) -> str:
    """Return the time at the gym: `3:00 PM`."""
    return f"{moment.astimezone(MANILA):%I:%M %p}".lstrip("0")


def format_day(moment: datetime) -> str:
    """Return the day at the gym: `Tuesday, December 29`."""
    local = moment.astimezone(MANILA)
    return f"{local:%A, %B} {local.day}"
