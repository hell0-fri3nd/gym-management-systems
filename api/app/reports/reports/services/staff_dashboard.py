from datetime import timedelta
from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.core.clock import manila_today, utc_now

from ..schemas import StaffDashboard
from ._day_range import DayRange
from ._directories import GymStatusDep, PaymentsDep, VisitsDep
from ._membership_overview import MembershipOverview
from ._takings import break_down

RECENT = timedelta(minutes=90)


class StaffDashboardService:
    """Today at the desk. `DashboardService` checks the role."""

    def __init__(
        self,
        payments: PaymentsDep,
        visits: VisitsDep,
        gym_status: GymStatusDep,
        memberships: Annotated[MembershipOverview, Depends()],
    ) -> None:
        self.payments = payments
        self.visits = visits
        self.gym_status = gym_status
        self.memberships = memberships

    async def read(self, staff_id: UUID) -> StaffDashboard:
        today = DayRange(manila_today(), manila_today())
        payments = await self.payments.list_between(today.starts_at, today.ends_at)
        visits = await self.visits.list_between(today.starts_at, today.ends_at)
        recent_from = utc_now() - RECENT
        return StaffDashboard(
            today=today.starts_on,
            checked_in_today=len(visits),
            checked_in_recently=sum(
                visit.checked_in_at is not None and visit.checked_in_at >= recent_from
                for visit in visits
            ),
            **await self.memberships.count(),
            sales=break_down(
                [payment for payment in payments if payment.received_by_user_id == staff_id]
            ),
            renewals=await self.memberships.list_due(),
            gym_status=await self.gym_status.read(),
        )
