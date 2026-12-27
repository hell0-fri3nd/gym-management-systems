from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import InvalidValueError, NotFoundError
from app.core.security import CurrentUser, Role, require_role

from .._queries import find_user
from .._writes import insert_user
from ..actions import IdentityAction
from ..models import User
from ..schemas import AccountCreate, AccountCreated
from ._account_reads import to_account_read
from .password_link_sender import PasswordLinkSenderDep


class AccountCreationService:
    """Creates Staff, Coach and Admin accounts."""

    def __init__(
        self, session: SessionDep, user: CurrentUser, links: PasswordLinkSenderDep
    ) -> None:
        self.session = session
        self.user = user
        self.links = links

    async def create(self, new: AccountCreate) -> AccountCreated:
        """Create the account, then text the person a link to set their password.

        The account stays when the text fails. Raises `ConflictError` for a taken email or number.
        """
        require_role(self.user, Role.ADMIN)
        if new.specialty and Role.COACH not in new.roles:
            raise InvalidValueError("not_a_coach", "Only a coach has a specialty.", "specialty")
        user = User(**new.model_dump(exclude={"roles"}))
        await insert_user(self.session, user, new.roles)
        entry = AuditEntry(
            action=IdentityAction.CREATE_USER,
            target_type="users",
            target_id=user.id,
            target_label=user.name,
            changes={"roles": {"before": [], "after": sorted(new.roles)}},
        )
        record(self.session, entry)
        await self.session.commit()
        if (found := await find_user(self.session, User.id == user.id)) is None:
            raise NotFoundError("user_not_found", "Account not found.")
        account = to_account_read(*found)
        is_sent = await self.links.send(account.id)
        return AccountCreated(**account.model_dump(), is_password_link_sent=is_sent)
