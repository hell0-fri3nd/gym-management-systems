from uuid import UUID

from sqlalchemy import func

from app.core.database import SessionDep
from app.core.exceptions import NotFoundError
from app.core.pagination import Page
from app.core.security import CurrentUser, Role, require_role

from .._queries import find_user, has_any_role, matches_text, order_users, select_users
from ..models import User
from ..schemas import AccountListParams, AccountRead
from ._account_reads import to_account_read

SORTABLE = {
    "name": User.name,
    "created_at": User.created_at,
    "last_seen_at": User.last_seen_at,
}


class AccountReadService:
    """Finds accounts for an Admin, members included."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def list(self, params: AccountListParams) -> Page[AccountRead]:
        """List the accounts that match every filter; several roles mean any of them."""
        require_role(self.user, Role.ADMIN)
        statement = select_users()
        if params.search and params.search.strip():
            statement = statement.where(matches_text(params.search))
        if params.role:
            statement = statement.where(has_any_role(params.role))
        if params.is_active is not None:
            statement = statement.where(User.is_active.is_(params.is_active))
        total = await self.session.scalar(
            statement.with_only_columns(func.count(), maintain_column_froms=True)
        )
        page = statement.order_by(*order_users(params.sort, SORTABLE))
        rows = await self.session.execute(page.offset(params.offset).limit(params.size))
        items = [to_account_read(user, frozenset(roles or ())) for user, roles in rows]
        return Page(items=items, page=params.page, size=params.size, total=total or 0)

    async def read(self, account_id: UUID) -> AccountRead:
        """Return one account. Raises `NotFoundError`."""
        require_role(self.user, Role.ADMIN)
        if (found := await find_user(self.session, User.id == account_id)) is None:
            raise NotFoundError("user_not_found", "Account not found.")
        return to_account_read(*found)
