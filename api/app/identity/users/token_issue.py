from collections.abc import Collection
from uuid import UUID

from app.core.security import AccessTokenClaims, create_access_token, create_refresh_token

from .schemas import AccessTokenRead, TokenPairRead


def issue_access_token(
    user_id: UUID, session_id: UUID, roles: Collection[str]
) -> AccessTokenRead:
    """Return a new access token. The caller has already proven who this is."""
    claims = AccessTokenClaims(sub=user_id, sid=session_id, roles=frozenset(roles))
    token, expires_at = create_access_token(claims)
    return AccessTokenRead(access_token=token, access_token_expires_at=expires_at)


def issue_token_pair(user_id: UUID, session_id: UUID, roles: Collection[str]) -> TokenPairRead:
    """Return new access and refresh tokens. The caller has already proven who this is."""
    access = issue_access_token(user_id, session_id, roles)
    token, expires_at = create_refresh_token(user_id, session_id)
    return TokenPairRead(
        access_token=access.access_token,
        access_token_expires_at=access.access_token_expires_at,
        refresh_token=token,
        refresh_token_expires_at=expires_at,
    )
