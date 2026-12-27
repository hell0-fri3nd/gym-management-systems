import hashlib
import hmac
import json
from dataclasses import dataclass, field
from datetime import UTC, timedelta
from uuid import UUID

from app.core.clock import utc_now
from app.core.config import get_settings

from .values import UserCredentials

LIFETIME = timedelta(hours=24)


@dataclass(frozen=True, slots=True)
class PasswordLink:
    """What a set-password link carries. Nothing about it is stored."""

    user_id: UUID
    expires_at: int
    signature: str = field(repr=False)


def create_password_link(account: UserCredentials) -> str | None:
    """Return the address to set a password at, or None while the settings are missing."""
    settings = get_settings()
    if settings.password_link_secret is None or not settings.web_url:
        return None
    expires_at = int((utc_now() + LIFETIME).timestamp())
    token = f"{account.id}.{expires_at}.{_sign(account, expires_at)}"
    # After the #, so browsers never send it and no web server logs it
    return f"{settings.web_url.rstrip('/')}/set-password#token={token}"


def parse_password_link(token: str) -> PasswordLink | None:
    """Return the parts of a link's token, or None when it is not one. Proves nothing."""
    try:
        user_id, expires_at, signature = token.split(".")
        return PasswordLink(UUID(user_id), int(expires_at), signature)
    except ValueError:
        return None


def is_password_link_valid(link: PasswordLink, account: UserCredentials) -> bool:
    """Say whether we signed the link, for this account as it is now, within 24 hours."""
    if get_settings().password_link_secret is None:
        return False
    expected = _sign(account, link.expires_at)
    is_ours = hmac.compare_digest(expected.encode(), link.signature.encode())
    return is_ours and utc_now().timestamp() < link.expires_at


def _sign(account: UserCredentials, expires_at: int) -> str:
    changed_at = account.password_changed_at
    signed = [
        str(account.id),
        expires_at,
        account.password_hash,
        changed_at.astimezone(UTC).isoformat() if changed_at else None,
        account.email,
        account.contact_number,
    ]
    secret = get_settings().password_link_secret
    if secret is None:
        raise RuntimeError("PASSWORD_LINK_SECRET is not set")
    key = secret.get_secret_value().encode()
    return hmac.new(key, json.dumps(signed).encode(), hashlib.sha256).hexdigest()
