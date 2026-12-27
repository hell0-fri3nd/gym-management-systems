from datetime import datetime
from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.core.clock import manila_today

from ..schemas import MemberDashboard, OwnMembership
from ._day_range import ONE_DAY, DayRange
from ._directories import GymStatusDep, MembershipsDep, VisitsDep
from ._own_coaching import OwnCoaching

RECENT_VISITS = 4


class MemberDashboardService:
    """A member's own membership, visits and sessions. `DashboardService` checks the role."""

    def __init__(
        self,
        memberships: MembershipsDep,
        visits: VisitsDep,
        coaching: Annotated[OwnCoaching, Depends()],
        gym_status: GymStatusDep,
    ) -> None:
        self.memberships = memberships
        self.visits = visits
        self.coaching = coaching
        self.gym_status = gym_status

    async def read(self, member_id: UUID) -> MemberDashboard:
        month = DayRange.month_of(manila_today())
        last_month = DayRange.month_of(month.starts_on - ONE_DAY)
        check_ins = await self._list_check_ins(member_id)
        return MemberDashboard(
            today=manila_today(),
            membership=await self._read_membership(member_id),
            visits_this_month=sum(moment in month for moment in check_ins),
            visits_last_month=sum(moment in last_month for moment in check_ins),
            recent_visits=check_ins[:RECENT_VISITS],
            coaching_packs=await self.coaching.list_open(member_id),
            next_session=await self.coaching.next_session(member_id),
            gym_status=await self.gym_status.read(),
        )

    async def _list_check_ins(self, member_id: UUID) -> list[datetime]:
        # The directory adds the visits from when the member was still a guest
        visits = await self.visits.list_for_person([member_id])
        check_ins = [visit.checked_in_at for visit in visits if visit.checked_in_at]
        return sorted(check_ins, reverse=True)

    async def _read_membership(self, member_id: UUID) -> OwnMembership | None:
        current = (await self.memberships.current_for([member_id])).get(member_id)
        if current is None:
            return None
        return OwnMembership(
            package_name=current.package_name,
            starts_on=current.starts_on,
            ends_on=current.ends_on,
            state=current.state,
        )
