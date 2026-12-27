from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import UnauthenticatedError
from app.core.security import decode_refresh_token
from app.identity.users import CredentialStoreDep, IdentityAction

from .._actor import set_request_actor
from ..schemas import RefreshCreate


class SignOutService:
    """Records a sign-out. Nothing is stored, so the web app is what ends the session."""

    def __init__(self, session: SessionDep, credentials: CredentialStoreDep) -> None:
        self.session = session
        self.credentials = credentials

    async def sign_out(self, leaving: RefreshCreate) -> None:
        """Record who signed out. A token that is not valid proves nobody, and is no error."""
        try:
            claims = decode_refresh_token(leaving.refresh_token.get_secret_value())
        except UnauthenticatedError:
            return
        if (account := await self.credentials.get(claims.sub)) is None:
            return
        set_request_actor(account.id, claims.sid, account.roles)
        entry = AuditEntry(
            action=IdentityAction.SIGN_OUT, target_type="users", target_id=account.id
        )
        record(self.session, entry)
        await self.session.commit()
