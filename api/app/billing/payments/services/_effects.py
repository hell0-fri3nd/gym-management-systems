from datetime import datetime
from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.billing.coaching_packs import CoachingPackDirectoryDep
from app.billing.memberships import MembershipReversalDep
from app.coaching.coaching_sessions import PackCancellation


class CancellationEffects:
    """Takes back what a cancelled payment bought. Never commits: the cancellation does."""

    def __init__(
        self,
        memberships: MembershipReversalDep,
        packs: CoachingPackDirectoryDep,
        sessions: Annotated[PackCancellation, Depends()],
    ) -> None:
        self.memberships = memberships
        self.packs = packs
        self.sessions = sessions

    async def reverse(self, payment_id: UUID, cancelled_at: datetime) -> None:
        """Cancel the membership, or the scheduled sessions of the pack. A day pass has neither."""
        await self.memberships.reverse(payment_id, cancelled_at)
        # Locked, so no session is booked on the pack while it is being cancelled
        if pack := await self.packs.get_by_payment(payment_id, for_update=True):
            await self.sessions.cancel_scheduled(pack.id)
