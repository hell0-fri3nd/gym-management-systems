from sqlalchemy import ColumnElement
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.audit import AuditEntry, Outcome, Severity, record_alone
from app.core.exceptions import RateLimitedError
from app.core.rate_limit import RateLimit, enforce_rate_limit


async def enforce_audited_limit(
    session: AsyncSession, rate_limit: RateLimit, *matches: ColumnElement[bool]
) -> None:
    """Like `enforce_rate_limit`, and records the refusal as `denied`.

    Match on `outcome` too, or the refusals themselves count toward the limit.
    """
    try:
        await enforce_rate_limit(session, rate_limit, *matches)
    except RateLimitedError:
        await record_alone(
            AuditEntry(
                action=rate_limit.action,
                outcome=Outcome.DENIED,
                severity=Severity.WARNING,
                reason="rate_limited",
            )
        )
        raise
