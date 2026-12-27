from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import func

from app.core.database import SessionDep
from app.core.exceptions import NotFoundError
from app.core.security import CurrentUser, Role, has_role, require_role

from .._queries import find_user, matches_text, order_users, select_users
from ..models import User
from ..values import MemberProfile, MemberSearch
from ._member_profile import to_member_profile

SORTABLE = {
    "name": User.name,
    "created_at": User.created_at,
    "account_number": User.account_number,
}


class MemberRecords:
    """Reads the member columns of `users`, for `identity.members`."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def get(self, member_id: UUID) -> MemberProfile:
        """Return a member. Raises `NotFoundError`, also when it is not yours to see."""
        is_allowed = has_role(self.user, Role.STAFF, Role.ADMIN) or member_id == self.user.id
        is_member = User.account_number.is_not(None)
        found = await find_user(self.session, User.id == member_id, is_member)
        if not is_allowed or found is None:
            raise NotFoundError("member_not_found", "Member not found.")
        return to_member_profile(found[0])

    async def search(self, search: MemberSearch) -> tuple[list[MemberProfile], int]:
        """Return one page of members, and how many match in all."""
        require_role(self.user, Role.STAFF, Role.ADMIN)
        statement = select_users().where(User.account_number.is_not(None))
        if search.text and search.text.strip():
            statement = statement.where(matches_text(search.text))
        if search.within is not None:
            statement = statement.where(User.id.in_(search.within))
        total = await self.session.scalar(
            statement.with_only_columns(func.count(), maintain_column_froms=True)
        )
        page = statement.order_by(*order_users(search.sort, SORTABLE))
        rows = await self.session.execute(page.offset(search.offset).limit(search.limit))
        return [to_member_profile(user) for user, _ in rows], total or 0


MemberRecordsDep = Annotated[MemberRecords, Depends()]
