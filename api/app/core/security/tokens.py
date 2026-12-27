from datetime import UTC, datetime, timedelta
from enum import StrEnum
from typing import Any
from uuid import UUID

import jwt
from pydantic import BaseModel, ValidationError

from app.core.config import get_settings
from app.core.exceptions import UnauthenticatedError

ALGORITHM = "HS256"
ACCESS_TOKEN_LIFETIME = timedelta(minutes=15)
REFRESH_TOKEN_LIFETIME = timedelta(days=7)
# Longer than the gym is open in one day
DISPLAY_TOKEN_LIFETIME = timedelta(hours=18)
REQUIRED_CLAIMS = ["exp", "iat", "sub", "sid", "type", "iss", "aud"]


class TokenType(StrEnum):
    ACCESS = "access"
    REFRESH = "refresh"
    DISPLAY = "display"


class AccessTokenClaims(BaseModel):
    sub: UUID
    sid: UUID
    roles: frozenset[str]


class RefreshTokenClaims(BaseModel):
    """`iat` is in whole seconds: compare it with a time cut to whole seconds."""

    sub: UUID
    sid: UUID
    iat: datetime


def create_access_token(claims: AccessTokenClaims) -> tuple[str, datetime]:
    """Return a signed access token and when it expires."""
    return _encode(claims.model_dump(mode="json"), TokenType.ACCESS, ACCESS_TOKEN_LIFETIME)


def create_refresh_token(user_id: UUID, session_id: UUID) -> tuple[str, datetime]:
    """Return a signed refresh token and when it expires. Nothing about it is stored."""
    claims = {"sub": str(user_id), "sid": str(session_id)}
    return _encode(claims, TokenType.REFRESH, REFRESH_TOKEN_LIFETIME)


def create_display_token(user_id: UUID, session_id: UUID) -> tuple[str, datetime]:
    """Return a signed token that only reads the gym's QR code, and when it expires."""
    claims = {"sub": str(user_id), "sid": str(session_id)}
    return _encode(claims, TokenType.DISPLAY, DISPLAY_TOKEN_LIFETIME)


def decode_access_token(token: str) -> AccessTokenClaims:
    """Return the token's claims. Raises `UnauthenticatedError` when it is not valid."""
    try:
        return AccessTokenClaims.model_validate(_decode(token, TokenType.ACCESS))
    except (jwt.PyJWTError, ValidationError) as error:
        raise UnauthenticatedError("invalid_token", "Please sign in again.") from error


def decode_refresh_token(token: str) -> RefreshTokenClaims:
    """Return the token's claims. Raises `UnauthenticatedError` when it is not valid.

    The caller still checks the account: turned off, or a newer `password_changed_at` or
    `sessions_ended_at`.
    """
    try:
        return RefreshTokenClaims.model_validate(_decode(token, TokenType.REFRESH))
    except (jwt.PyJWTError, ValidationError) as error:
        raise UnauthenticatedError("invalid_refresh_token", "Please sign in again.") from error


def decode_display_token(token: str) -> None:
    """Raise `UnauthenticatedError` unless the token may read the gym's QR code."""
    try:
        _decode(token, TokenType.DISPLAY)
    except jwt.PyJWTError as error:
        raise UnauthenticatedError(
            "invalid_display_token", "Please start this screen again."
        ) from error


def _encode(
    claims: dict[str, Any], token_type: TokenType, lifetime: timedelta
) -> tuple[str, datetime]:
    settings = get_settings()
    issued_at = datetime.now(UTC).replace(microsecond=0)
    expires_at = issued_at + lifetime
    payload = claims | {
        "type": token_type.value,
        "iss": settings.jwt_issuer,
        "aud": settings.jwt_audience,
        "iat": issued_at,
        "exp": expires_at,
    }
    token = jwt.encode(payload, settings.jwt_secret.get_secret_value(), algorithm=ALGORITHM)
    return token, expires_at


def _decode(token: str, token_type: TokenType) -> dict[str, Any]:
    settings = get_settings()
    payload = jwt.decode(
        token,
        settings.jwt_secret.get_secret_value(),
        algorithms=[ALGORITHM],
        audience=settings.jwt_audience,
        issuer=settings.jwt_issuer,
        options={"require": REQUIRED_CLAIMS},
    )
    if payload["type"] != token_type:
        raise jwt.InvalidTokenError("Wrong token type")
    return payload
