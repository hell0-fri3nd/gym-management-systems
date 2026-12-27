from datetime import timedelta

from pydantic import SecretStr
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.audit import AuditEntry, Outcome, Severity, record_alone
from app.core.context import Actor
from app.core.exceptions import InvalidValueError
from app.core.models import AuditEvent
from app.core.rate_limit import RateLimit
from app.core.security import verify_password

from ..actions import IdentityAction
from ..rate_limits import enforce_audited_limit
from ..values import UserCredentials
from .credentials import CredentialStore

WRONG_PASSWORDS = RateLimit(IdentityAction.CONFIRM_PASSWORD, 5, timedelta(minutes=15))


async def enforce_password_tries(session: AsyncSession, user: Actor) -> None:
    """Raise `RateLimitedError` after 5 wrong passwords by this person in 15 minutes."""
    await enforce_audited_limit(
        session,
        WRONG_PASSWORDS,
        AuditEvent.outcome == Outcome.FAILURE,
        AuditEvent.actor_id == user.id,
    )


async def record_wrong_password(field: str) -> InvalidValueError:
    """Record the failure, and return the error to raise."""
    await record_alone(
        AuditEntry(
            action=IdentityAction.CONFIRM_PASSWORD,
            outcome=Outcome.FAILURE,
            severity=Severity.WARNING,
            reason="wrong_password",
        )
    )
    return InvalidValueError("wrong_password", "This password is not right.", field)


async def confirm_own_password(
    session: AsyncSession, user: Actor, password: SecretStr, field: str
) -> UserCredentials:
    """Return the signed-in person's account once the password is proven to be theirs.

    Raises `InvalidValueError` on `field`, or `RateLimitedError`. Does not commit.
    """
    await enforce_password_tries(session, user)
    account = await CredentialStore(session).get(user.id)
    is_right = await verify_password(
        password.get_secret_value(), account.password_hash if account else None
    )
    if account is None or not account.is_active or not is_right:
        raise await record_wrong_password(field)
    return account
