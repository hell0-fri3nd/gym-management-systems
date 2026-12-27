from datetime import timedelta
from uuid import UUID

from app.core.audit import AuditEntry, Outcome, Severity, record, record_alone
from app.core.database import SessionDep
from app.core.exceptions import InvalidValueError
from app.core.models import AuditEvent
from app.core.rate_limit import RateLimit, from_this_client
from app.core.security import hash_password
from app.identity.users import (
    CredentialStoreDep,
    IdentityAction,
    enforce_audited_limit,
    is_password_link_valid,
    parse_password_link,
    refuse_common_password,
)

from ..schemas import PasswordCreate

CLIENT_LIMIT = RateLimit(IdentityAction.SET_PASSWORD, 20, timedelta(minutes=15))


class PasswordSettingService:
    """Sets a password with a link."""

    def __init__(self, session: SessionDep, credentials: CredentialStoreDep) -> None:
        self.session = session
        self.credentials = credentials

    async def set_password(self, new: PasswordCreate) -> None:
        """Save the password. The link stops working, and every session ends.

        Raises `InvalidValueError` for a link that is wrong, used or ended, and for a common
        password, which does not use the link up.
        """
        is_failure = AuditEvent.outcome == Outcome.FAILURE
        await enforce_audited_limit(self.session, CLIENT_LIMIT, is_failure, from_this_client())
        link = parse_password_link(new.token.get_secret_value())
        account = await self.credentials.get(link.user_id) if link else None
        if link is None or account is None or not account.is_active:
            raise await _refuse(None)
        if not is_password_link_valid(link, account):
            raise await _refuse(account.id)
        refuse_common_password(new.password, "password")
        password_hash = await hash_password(new.password.get_secret_value())
        # False when another request used the same link in the meantime
        if not await self.credentials.set_password(account, password_hash):
            raise await _refuse(account.id)
        entry = AuditEntry(
            action=IdentityAction.SET_PASSWORD, target_type="users", target_id=account.id
        )
        record(self.session, entry)
        await self.session.commit()


async def _refuse(user_id: UUID | None) -> InvalidValueError:
    await record_alone(
        AuditEntry(
            action=IdentityAction.SET_PASSWORD,
            outcome=Outcome.FAILURE,
            severity=Severity.WARNING,
            reason="invalid_password_link",
            target_type="users" if user_id else None,
            target_id=user_id,
        )
    )
    return InvalidValueError(
        "invalid_password_link", "This link was used or has ended. Ask for a new one.", "token"
    )
