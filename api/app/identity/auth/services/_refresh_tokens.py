from pydantic import SecretStr

from app.core.audit import AuditEntry, Outcome, Severity, record_alone
from app.core.exceptions import UnauthenticatedError
from app.core.security import RefreshTokenClaims, decode_refresh_token
from app.identity.users import CredentialStore, IdentityAction, UserCredentials


async def check_refresh_token(
    credentials: CredentialStore, token: SecretStr, *, for_update: bool = False
) -> tuple[RefreshTokenClaims, UserCredentials]:
    """Return the token's claims and its account, locked when `for_update`.

    Raises `UnauthenticatedError` when the token is not valid, the account is gone or turned
    off, or something ended the session since. Every refusal is recorded.
    """
    try:
        claims = decode_refresh_token(token.get_secret_value())
    except UnauthenticatedError:
        await _record_refusal(None, "invalid_token")
        raise
    account = await credentials.get(claims.sub, for_update=for_update)
    if account is None or not account.is_active:
        reason = "account_turned_off"
    elif _has_ended(claims, account):
        reason = "session_ended"
    else:
        return claims, account
    await _record_refusal(claims, reason)
    raise UnauthenticatedError("invalid_refresh_token", "Please sign in again.")


def needs_pin(account: UserCredentials) -> bool:
    """Say whether this account renews with a PIN: any account that set one."""
    return account.pin_hash is not None


def _has_ended(claims: RefreshTokenClaims, account: UserCredentials) -> bool:
    ends = (account.password_changed_at, account.sessions_ended_at)
    # `iat` is in whole seconds
    return any(claims.iat < end.replace(microsecond=0) for end in ends if end)


async def _record_refusal(claims: RefreshTokenClaims | None, reason: str) -> None:
    await record_alone(
        AuditEntry(
            action=IdentityAction.REFRESH,
            outcome=Outcome.FAILURE,
            severity=Severity.WARNING,
            reason=reason,
            target_type="users" if claims else None,
            target_id=claims.sub if claims else None,
        )
    )
