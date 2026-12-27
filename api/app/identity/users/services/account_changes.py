from typing import Any
from uuid import UUID

from app.core.audit import AuditEntry, record
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.exceptions import InvalidValueError, NotFoundError
from app.core.security import CurrentUser, Role, require_role

from .._queries import find_user
from .._writes import apply_changes, flush_unique, replace_roles
from ..actions import IdentityAction
from ..models import User
from ..schemas import AccountRead, AccountUpdate
from ._account_reads import to_account_read
from ._admin_guard import refuse_losing_admin


class AccountChangeService:
    """Edits accounts, their roles, and turns them off and on."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def update(self, account_id: UUID, change: AccountUpdate) -> AccountRead:
        """Change the fields sent. A member keeps the member role.

        Raises `NotFoundError`, `InvalidValueError`, or `ConflictError` for a taken email or
        number, the Admin's own access, and the last Admin.
        """
        require_role(self.user, Role.ADMIN)
        found = await find_user(self.session, User.id == account_id, for_update=True)
        if found is None:
            raise NotFoundError("user_not_found", "Account not found.")
        user, roles = found
        values = change.model_dump(exclude_unset=True)
        new_roles = _keep_member(values.pop("roles", None), roles)
        stays_admin = Role.ADMIN in new_roles and values.get("is_active", user.is_active)
        if Role.ADMIN in roles and user.is_active and not stays_admin:
            await refuse_losing_admin(self.session, self.user, user.id)
        _add_role_effects(user, new_roles, values)

        changes = apply_changes(user, values)
        await flush_unique(self.session)
        if new_roles != roles:
            changes["roles"] = {"before": sorted(roles), "after": sorted(new_roles)}
            await replace_roles(self.session, user.id, new_roles)
        if changes:
            await self._save(user, changes)
        return to_account_read(user, new_roles)

    async def _save(self, user: User, changes: dict[str, Any]) -> None:
        if "is_active" in changes and not user.is_active:
            # So that turning the account on again does not bring old sessions back
            user.sessions_ended_at = utc_now()
        await flush_unique(self.session)
        entry = AuditEntry(
            action=IdentityAction.UPDATE_USER,
            target_type="users",
            target_id=user.id,
            target_label=user.name,
            changes=changes,
        )
        record(self.session, entry)
        await self.session.commit()


def _keep_member(chosen: frozenset[Role] | None, current: frozenset[str]) -> frozenset[str]:
    if chosen is None:
        return current
    roles = frozenset(role.value for role in chosen) | (current & {Role.MEMBER.value})
    if not roles:
        raise InvalidValueError("role_required", "Choose at least one role.", "roles")
    return roles


def _add_role_effects(user: User, roles: frozenset[str], values: dict[str, Any]) -> None:
    if Role.COACH not in roles:
        if values.get("specialty"):
            raise InvalidValueError("not_a_coach", "Only a coach has a specialty.", "specialty")
        values["specialty"] = None
