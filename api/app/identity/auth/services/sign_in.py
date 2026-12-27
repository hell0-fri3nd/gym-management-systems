from datetime import timedelta
from uuid import uuid4

from app.core.audit import AuditEntry, Outcome, Severity, record, record_alone
from app.core.database import SessionDep
from app.core.exceptions import UnauthenticatedError
from app.core.models import AuditEvent
from app.core.rate_limit import RateLimit, from_this_client
from app.core.security import verify_password
from app.identity.users import (
    CredentialStoreDep,
    IdentityAction,
    TokenPairRead,
    UserCredentials,
    enforce_audited_limit,
    issue_token_pair,
)

from .._actor import set_request_actor
from .._identifiers import hash_identifier, is_about_identifier, normalize_identifier
from ..schemas import SignInCreate

WINDOW = timedelta(minutes=15)
ACCOUNT_LIMIT = RateLimit(IdentityAction.SIGN_IN, 10, WINDOW)
# High, because everyone at the gym may share one address
CLIENT_LIMIT = RateLimit(IdentityAction.SIGN_IN, 50, WINDOW)


class SignInService:
    """Signs a person in with their password."""

    def __init__(self, session: SessionDep, credentials: CredentialStoreDep) -> None:
        self.session = session
        self.credentials = credentials

    async def sign_in(self, attempt: SignInCreate) -> TokenPairRead:
        """Return a new token pair.

        Raises the same `UnauthenticatedError`, after the same work, for an unknown account, a
        wrong password, an account turned off and one without a password.
        """
        identifier = normalize_identifier(attempt.identifier)
        identifier_hash = hash_identifier(identifier)
        await self._enforce_limits(identifier_hash)
        account = await self.credentials.find_by_identifier(identifier)
        # Hashing is slow: the connection goes back first
        await self.session.rollback()
        is_right = await verify_password(
            attempt.password.get_secret_value(), account.password_hash if account else None
        )
        if account is None or not account.is_active or not is_right:
            await self._record_failure(account, identifier_hash)
            raise UnauthenticatedError(
                "invalid_credentials", "These sign-in details are not right."
            )
        return await self._start_session(account)

    async def _enforce_limits(self, identifier_hash: str) -> None:
        is_failure = AuditEvent.outcome == Outcome.FAILURE
        await enforce_audited_limit(
            self.session, ACCOUNT_LIMIT, is_failure, is_about_identifier(identifier_hash)
        )
        await enforce_audited_limit(self.session, CLIENT_LIMIT, is_failure, from_this_client())

    async def _record_failure(
        self, account: UserCredentials | None, identifier_hash: str
    ) -> None:
        # Never what was typed: people type passwords in the wrong field
        await record_alone(
            AuditEntry(
                action=IdentityAction.SIGN_IN,
                outcome=Outcome.FAILURE,
                severity=Severity.WARNING,
                reason="invalid_credentials",
                target_type="users" if account else None,
                target_id=account.id if account else None,
                changes={"identifier_hash": identifier_hash},
            )
        )

    async def _start_session(self, account: UserCredentials) -> TokenPairRead:
        session_id = uuid4()
        set_request_actor(account.id, session_id, account.roles)
        entry = AuditEntry(
            action=IdentityAction.SIGN_IN, target_type="users", target_id=account.id
        )
        record(self.session, entry)
        await self.credentials.mark_seen(account.id)
        await self.session.commit()
        return issue_token_pair(account.id, session_id, account.roles)
