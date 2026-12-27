from uuid import UUID

from sqlalchemy import func, select

from app.core.audit import AuditEntry, Outcome, Severity, record
from app.core.database import SessionDep
from app.core.exceptions import UnauthenticatedError
from app.core.models import AuditEvent
from app.core.security import verify_password
from app.identity.users import (
    AccessTokenRead,
    CredentialStoreDep,
    IdentityAction,
    issue_access_token,
)

from .._actor import set_request_actor
from ..schemas import PinRefreshCreate
from ._refresh_tokens import check_refresh_token, needs_pin

MAX_WRONG_PINS = 5
PROOFS = [IdentityAction.SIGN_IN, IdentityAction.REFRESH_WITH_PIN]


class PinRefreshService:
    """Renews the access token of a person with their PIN."""

    def __init__(self, session: SessionDep, credentials: CredentialStoreDep) -> None:
        self.session = session
        self.credentials = credentials

    async def refresh(self, renewal: PinRefreshCreate) -> AccessTokenRead:
        """Return a new access token.

        Raises `UnauthenticatedError`: `invalid_refresh_token`, `invalid_pin`, or `pin_locked`
        from the fifth wrong PIN on, until the person signs in with their password.
        """
        # The lock on the account makes guesses sent together wait for each other's result
        claims, account = await check_refresh_token(
            self.credentials, renewal.refresh_token, for_update=True
        )
        wrong_pins = await self._count_wrong_pins(account.id)
        if wrong_pins >= MAX_WRONG_PINS:
            raise await self._refuse(account.id, "pin_locked", Outcome.DENIED)
        pin_hash = account.pin_hash if needs_pin(account) else None
        if not await verify_password(renewal.pin.get_secret_value(), pin_hash):
            is_last = wrong_pins + 1 >= MAX_WRONG_PINS
            code = "pin_locked" if is_last else "invalid_pin"
            raise await self._refuse(account.id, code, Outcome.FAILURE)

        set_request_actor(account.id, claims.sid, account.roles)
        record(self.session, _describe(account.id))
        await self.credentials.mark_seen(account.id)
        await self.session.commit()
        return issue_access_token(account.id, claims.sid, account.roles)

    async def _count_wrong_pins(self, user_id: UUID) -> int:
        """Count since the last right PIN or password sign-in."""
        is_theirs = (AuditEvent.target_type == "users", AuditEvent.target_id == user_id)
        proven_at = await self.session.scalar(
            select(func.max(AuditEvent.occurred_at)).where(
                *is_theirs,
                AuditEvent.action.in_(PROOFS),
                AuditEvent.outcome == Outcome.SUCCESS,
            )
        )
        wrong = select(func.count()).where(
            *is_theirs,
            AuditEvent.action == IdentityAction.REFRESH_WITH_PIN,
            AuditEvent.outcome == Outcome.FAILURE,
        )
        if proven_at is not None:
            wrong = wrong.where(AuditEvent.occurred_at > proven_at)
        return await self.session.scalar(wrong) or 0

    async def _refuse(self, user_id: UUID, code: str, outcome: Outcome) -> UnauthenticatedError:
        # Committed here, not by record_alone: the next guess must see it once the lock is free
        record(self.session, _describe(user_id, outcome, code))
        await self.session.commit()
        message = "This PIN is not right."
        if code == "pin_locked":
            message = "The PIN is locked. Sign in with your password."
        return UnauthenticatedError(code, message)


def _describe(
    user_id: UUID, outcome: Outcome = Outcome.SUCCESS, reason: str | None = None
) -> AuditEntry:
    return AuditEntry(
        action=IdentityAction.REFRESH_WITH_PIN,
        outcome=outcome,
        severity=Severity.INFO if outcome is Outcome.SUCCESS else Severity.WARNING,
        reason=reason,
        target_type="users",
        target_id=user_id,
    )
