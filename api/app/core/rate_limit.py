from dataclasses import dataclass
from datetime import timedelta

from sqlalchemy import ColumnElement, func, select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.clock import utc_now
from app.core.context import request_context
from app.core.exceptions import RateLimitedError
from app.core.models import AuditEvent


@dataclass(frozen=True, slots=True)
class RateLimit:
    """How many `audit_events` rows of one action are allowed within a window."""

    action: str
    limit: int
    window: timedelta


async def enforce_rate_limit(
    session: AsyncSession, rate_limit: RateLimit, *matches: ColumnElement[bool]
) -> None:
    """Raise `RateLimitedError` when the matching events reach the limit.

    The caller records the events, failures through `record_alone`. `matches` says whose they
    are, such as `AuditEvent.target_id == user.id` or `from_this_client()`.
    """
    statement = select(func.count()).where(
        AuditEvent.action == rate_limit.action,
        AuditEvent.occurred_at > utc_now() - rate_limit.window,
        *matches,
    )
    if (await session.scalar(statement) or 0) >= rate_limit.limit:
        raise RateLimitedError


def from_this_client() -> ColumnElement[bool]:
    """Match the events that came from the current request's client address."""
    context = request_context.get()
    return AuditEvent.source_ip == (context.source_ip if context else None)
