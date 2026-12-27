from app.core.database import SessionDep
from app.core.exceptions import UnauthenticatedError
from app.identity.users import AccessTokenRead, CredentialStoreDep, issue_access_token

from .._actor import set_request_actor
from ..schemas import RefreshCreate
from ._refresh_tokens import check_refresh_token, needs_pin


class RefreshService:
    """Renews an access token silently."""

    def __init__(self, session: SessionDep, credentials: CredentialStoreDep) -> None:
        self.session = session
        self.credentials = credentials

    async def refresh(self, renewal: RefreshCreate) -> AccessTokenRead:
        """Return a new access token, with the roles read again.

        Raises `UnauthenticatedError`: `invalid_refresh_token`, or `pin_required` for Staff.
        """
        claims, account = await check_refresh_token(self.credentials, renewal.refresh_token)
        if needs_pin(account):
            raise UnauthenticatedError("pin_required", "Enter your PIN to continue.")
        set_request_actor(account.id, claims.sid, account.roles)
        await self.credentials.mark_seen(account.id)
        await self.session.commit()
        return issue_access_token(account.id, claims.sid, account.roles)
