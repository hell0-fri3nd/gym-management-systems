from typing import Annotated

from fastapi import Depends

from app.core.exceptions import PermissionDeniedError
from app.core.security import CurrentUser, Role, has_role, require_role

from ..schemas import DashboardRead
from .admin_dashboard import AdminDashboardService
from .coach_dashboard import CoachDashboardService
from .member_dashboard import MemberDashboardService
from .staff_dashboard import StaffDashboardService


class RoleDashboards:
    """The dashboard of each role."""

    def __init__(
        self,
        admin: Annotated[AdminDashboardService, Depends()],
        staff: Annotated[StaffDashboardService, Depends()],
        coach: Annotated[CoachDashboardService, Depends()],
        member: Annotated[MemberDashboardService, Depends()],
    ) -> None:
        self.admin = admin
        self.staff = staff
        self.coach = coach
        self.member = member


class DashboardService:
    """Opens the dashboard of a role the user has."""

    def __init__(
        self, user: CurrentUser, dashboards: Annotated[RoleDashboards, Depends()]
    ) -> None:
        self.user = user
        self.dashboards = dashboards

    async def read(self, view: Role | None) -> DashboardRead:
        """Return the dashboard for `view`, or for the user's first role.

        The order is Admin, Staff, Coach, Member.
        Raises `PermissionDeniedError` when the user does not have that role.
        """
        role = view or self._first_role()
        require_role(self.user, role)
        match role:
            case Role.ADMIN:
                return await self.dashboards.admin.read()
            case Role.STAFF:
                return await self.dashboards.staff.read(self.user.id)
            case Role.COACH:
                return await self.dashboards.coach.read(self.user.id)
            case Role.MEMBER:
                return await self.dashboards.member.read(self.user.id)

    def _first_role(self) -> Role:
        for role in Role:
            if has_role(self.user, role):
                return role
        raise PermissionDeniedError("dashboard")
