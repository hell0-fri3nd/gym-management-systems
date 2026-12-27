from typing import Annotated

from fastapi import Depends
from fastapi.security import HTTPAuthorizationCredentials, HTTPBearer

from app.core.audit import AuditEntry, Outcome, Severity, record_alone
from app.core.context import Actor, request_context
from app.core.exceptions import UnauthenticatedError

from .tokens import decode_access_token

# auto_error off: a missing token must reach the audit log and use our error shape
_bearer = HTTPBearer(auto_error=False)


async def get_current_user(
    credentials: Annotated[HTTPAuthorizationCredentials | None, Depends(_bearer)],
) -> Actor:
    """Return the user the access token names. Raises `UnauthenticatedError` without a valid one."""
    try:
        if credentials is None:
            raise UnauthenticatedError("missing_token", "Please sign in.")
        claims = decode_access_token(credentials.credentials)
    except UnauthenticatedError as error:
        await record_alone(
            AuditEntry(
                action="access.denied",
                outcome=Outcome.DENIED,
                severity=Severity.WARNING,
                reason=error.code,
            )
        )
        raise

    actor = Actor(id=claims.sub, session_id=claims.sid, roles=claims.roles)
    if context := request_context.get():
        context.actor = actor
    return actor


CurrentUser = Annotated[Actor, Depends(get_current_user)]
