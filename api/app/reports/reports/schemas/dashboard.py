from typing import Annotated

from pydantic import Field

from .admin_dashboard import AdminDashboard
from .coach_dashboard import CoachDashboard
from .member_dashboard import MemberDashboard
from .staff_dashboard import StaffDashboard

DashboardRead = Annotated[
    AdminDashboard | StaffDashboard | CoachDashboard | MemberDashboard,
    Field(discriminator="view"),
]
