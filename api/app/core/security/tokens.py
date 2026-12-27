import hashlib
import secrets
from datetime import UTC, datetime, timedelta
from uuid import UUID

import jwt
from pydantic import BaseModel, ValidationError

from app.core.config import get_settings
from app.core.exceptions import UnauthenticatedError

ALGORITHM = "HS256"
ACCESS_TOKEN_LIFETIME = timedelta(minutes=15)
REQUIRED_CLAIMS = ["exp", "iat", "sub", "sid", "iss", "aud"]


class AccessTokenClaims(BaseModel):
    sub: UUID
    sid: UUID
    roles: frozenset[str]


def create_access_token(claims: AccessTokenClaims) -> tuple[str, datetime]:
    """Return a signed access token and when it expires."""
    settings = get_settings()
    issued_at = datetime.now(UTC)
    expires_at = issued_at + ACCESS_TOKEN_LIFETIME
    payload = claims.model_dump(mode="json") | {
        "iss": settings.jwt_issuer,
        "aud": settings.jwt_audience,
        "iat": issued_at,
        "exp": expires_at,
    }
    token = jwt.encode(
        payload,
        settings.jwt_secret.get_secret_value(),
        algorithm=ALGORITHM,
    )
    return token, expires_at


def decode_access_token(token: str) -> AccessTokenClaims:
    """Return the token's claims. Raises `UnauthenticatedError` when it is not valid."""
    settings = get_settings()
    try:
        payload = jwt.decode(
            token,
            settings.jwt_secret.get_secret_value(),
            algorithms=[ALGORITHM],
            audience=settings.jwt_audience,
            issuer=settings.jwt_issuer,
            options={"require": REQUIRED_CLAIMS},
        )
        return AccessTokenClaims.model_validate(payload)
    except (jwt.PyJWTError, ValidationError) as error:
        raise UnauthenticatedError("invalid_token", "Please sign in again.") from error


def create_refresh_token() -> str:
    """Return a new refresh token. Store only its `hash_token`."""
    return secrets.token_urlsafe(32)


def hash_token(token: str) -> str:
    """Return the SHA-256 hash a random token is stored and looked up by."""
    return hashlib.sha256(token.encode()).hexdigest()
