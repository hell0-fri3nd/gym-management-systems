from collections import defaultdict
from collections.abc import Collection
from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.core.clock import manila_today, utc_now

from ..schemas import CoachDashboard, FreeTime
from ._coach_clients import CoachClients
from ._coach_schedule import CoachSchedule
from ._day_range import DayRange
from ._directories import SlotsDep
from ._pack_balances import PackBalance, PackBalances


class CoachDashboardService:
    """A coach's own sessions, clients and free times. `DashboardService` checks the role."""

    def __init__(
        self,
        balances: Annotated[PackBalances, Depends()],
        clients: Annotated[CoachClients, Depends()],
        schedule: Annotated[CoachSchedule, Depends()],
        slots: SlotsDep,
    ) -> None:
        self.balances = balances
        self.clients = clients
        self.schedule = schedule
        self.slots = slots

    async def read(self, coach_id: UUID) -> CoachDashboard:
        balances = await self.balances.for_coach(coach_id)
        clients = await self.clients.list_open(balances)
        client_ids = {balance.pack.member_user_id for balance in balances}
        return CoachDashboard(
            today=manila_today(),
            schedule=await self.schedule.read(coach_id, client_ids),
            active_clients=len(clients),
            new_clients=_count_new_clients(balances),
            clients=clients,
            free_times=await self._list_free_times(coach_id),
        )

    async def _list_free_times(self, coach_id: UUID) -> list[FreeTime]:
        today, now = manila_today(), utc_now()
        slots = await self.slots.list_slots(coach_id, today, today)
        return [
            FreeTime(starts_at=slot.starts_at, ends_at=slot.ends_at)
            for slot in slots
            if not slot.is_taken and slot.starts_at > now
        ]


def _count_new_clients(balances: Collection[PackBalance]) -> int:
    """Count the members whose first pack with this coach was bought this month."""
    month = DayRange.month_of(manila_today())
    bought_at = defaultdict(list)
    for balance in balances:
        bought_at[balance.pack.member_user_id].append(balance.pack.created_at)
    return sum(min(moments) >= month.starts_at for moments in bought_at.values())
