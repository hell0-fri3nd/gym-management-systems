from enum import StrEnum

from app.core.context import Actor
from app.core.exceptions import PermissionDeniedError

from .current_user import CurrentUser


class Role(StrEnum):
    ADMIN = "admin"
    STAFF = "staff"
    COACH = "coach"
    MEMBER = "member"


def has_role(user: Actor, *roles: Role) -> bool:
    """Say whether the user has at least one of the roles."""
    return not user.roles.isdisjoint(roles)


def require_role(user: Actor, *roles: Role) -> None:
    """Raise `PermissionDeniedError` unless the user has one of the roles. For services."""
    if not has_role(user, *roles):
        raise PermissionDeniedError(" or ".join(roles))


class RequireRole:
    """Router dependency: `dependencies=[Depends(RequireRole(Role.STAFF, Role.ADMIN))]`."""

    def __init__(self, *roles: Role) -> None:
        self.roles = roles

    async def __call__(self, user: CurrentUser) -> Actor:
        require_role(user, *self.roles)
        return user
