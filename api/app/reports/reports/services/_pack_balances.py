from collections.abc import Collection
from dataclasses import dataclass
from uuid import UUID

from app.billing.coaching_packs import CoachingPackSummary

from ._directories import CoachingPacksDep, SessionUsageDep


@dataclass(frozen=True, slots=True)
class PackBalance:
    pack: CoachingPackSummary
    sessions_left: int


class PackBalances:
    """Coaching packs that are not cancelled, with their sessions left."""

    def __init__(self, packs: CoachingPacksDep, usage: SessionUsageDep) -> None:
        self.packs = packs
        self.usage = usage

    async def for_coach(self, coach_id: UUID) -> list[PackBalance]:
        return await self._balance(await self.packs.list_for_coach(coach_id))

    async def for_member(self, member_id: UUID) -> list[PackBalance]:
        return await self._balance(await self.packs.list_for_member(member_id))

    async def _balance(self, packs: Collection[CoachingPackSummary]) -> list[PackBalance]:
        kept = [pack for pack in packs if not pack.is_cancelled]
        used = await self.usage.used_counts([pack.id for pack in kept])
        return [
            PackBalance(pack, max(pack.session_count - used.get(pack.id, 0), 0)) for pack in kept
        ]
