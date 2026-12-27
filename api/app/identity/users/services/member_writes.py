from dataclasses import asdict
from typing import Annotated, Any
from uuid import UUID

from fastapi import Depends

from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import NotFoundError, PermissionDeniedError
from app.core.security import CurrentUser, Role, has_role, require_role

from .._queries import find_user
from .._writes import apply_changes, flush_unique, insert_user
from ..actions import IdentityAction
from ..models import User
from ..values import MemberProfile, NewMember
from ._account_numbers import next_account_number
from ._member_profile import to_member_profile


class MemberWrites:
    """Adds and edits members in `users`, with their events. Does not commit."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def add(self, new: NewMember) -> MemberProfile:
        """Add a member with the next account number.

        Raises `ConflictError` when anyone, a coach too, has the email or contact number.
        """
        require_role(self.user, Role.STAFF, Role.ADMIN)
        user = User(**asdict(new), account_number=await next_account_number(self.session))
        await insert_user(self.session, user, [Role.MEMBER])
        self._record(IdentityAction.CREATE_MEMBER, user)
        return to_member_profile((await self._find(user.id))[0])

    async def update(self, member_id: UUID, values: dict[str, Any]) -> MemberProfile:
        """Set the values that differ.

        Only an Admin edits a member who is also Staff, Coach or Admin: with a new contact
        number, Staff could otherwise have an Admin's password link sent to themselves.
        """
        require_role(self.user, Role.STAFF, Role.ADMIN)
        user, roles = await self._find(member_id)
        if roles != {Role.MEMBER} and not has_role(self.user, Role.ADMIN):
            raise PermissionDeniedError(Role.ADMIN)
        if changes := apply_changes(user, values):
            await flush_unique(self.session)
            self._record(IdentityAction.UPDATE_MEMBER, user, changes)
        return to_member_profile(user)

    async def _find(self, member_id: UUID) -> tuple[User, frozenset[str]]:
        is_member = User.account_number.is_not(None)
        found = await find_user(self.session, User.id == member_id, is_member, for_update=True)
        if found is None:
            raise NotFoundError("member_not_found", "Member not found.")
        return found

    def _record(
        self, action: IdentityAction, user: User, changes: dict[str, Any] | None = None
    ) -> None:
        entry = AuditEntry(
            action=action,
            target_type="users",
            target_id=user.id,
            target_label=user.name,
            changes=changes,
        )
        record(self.session, entry)


MemberWritesDep = Annotated[MemberWrites, Depends()]
