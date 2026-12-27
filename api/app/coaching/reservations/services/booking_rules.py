from datetime import datetime
from typing import Annotated

from fastapi import Depends

from app.billing.coaching_packs import CoachingPackDirectory, CoachingPackSummary
from app.billing.memberships import MembershipDirectory
from app.coaching.coaches import OpenSlot, SlotDirectory
from app.coaching.coaching_sessions import BookedTimes, SessionUsage
from app.core.clock import MANILA
from app.core.exceptions import ConflictError

from ..schemas import SessionCreate


class BookingRules:
    """Decides whether a pack may be used for a time."""

    def __init__(
        self,
        usage: Annotated[SessionUsage, Depends()],
        memberships: Annotated[MembershipDirectory, Depends()],
        slots: Annotated[SlotDirectory, Depends()],
        packs: Annotated[CoachingPackDirectory, Depends()],
        booked: Annotated[BookedTimes, Depends()],
    ) -> None:
        self.usage = usage
        self.memberships = memberships
        self.slots = slots
        self.packs = packs
        self.booked = booked

    async def check(self, pack: CoachingPackSummary, body: SessionCreate) -> OpenSlot:
        """Return the open time to book. Raises `ConflictError` for the first broken rule."""
        await self._check_pack(pack, body)
        await self._check_membership(pack, body.starts_at)
        slot = await self._find_slot(pack, body.starts_at)
        await self._check_member_is_free(pack, slot)
        return slot

    async def _check_pack(self, pack: CoachingPackSummary, body: SessionCreate) -> None:
        if pack.is_cancelled:
            raise ConflictError("coaching_pack_cancelled", "This coaching pack was cancelled.")
        if pack.coach_user_id != body.coach_user_id:
            raise ConflictError("wrong_coach", "This coaching pack is for another coach.")
        used = await self.usage.used_counts([pack.id])
        if used[pack.id] >= pack.session_count:
            raise ConflictError("no_sessions_left", "This coaching pack has no sessions left.")

    async def _check_membership(self, pack: CoachingPackSummary, starts_at: datetime) -> None:
        day = starts_at.astimezone(MANILA).date()
        if not await self.memberships.covers(pack.member_user_id, day):
            raise ConflictError(
                "membership_expired", "No membership covers the day of this session. Renew first."
            )

    async def _find_slot(self, pack: CoachingPackSummary, starts_at: datetime) -> OpenSlot:
        day = starts_at.astimezone(MANILA).date()
        slots = await self.slots.list_slots(pack.coach_user_id, day, day)
        slot = next((slot for slot in slots if slot.starts_at == starts_at), None)
        if slot is None:
            raise ConflictError("slot_not_open", "The coach is not open at this time.")
        if slot.is_taken:
            raise ConflictError("slot_taken", "Someone already took this time.")
        return slot

    async def _check_member_is_free(self, pack: CoachingPackSummary, slot: OpenSlot) -> None:
        await self.booked.lock_member(pack.member_user_id)
        packs = await self.packs.list_for_member(pack.member_user_id)
        if await self.booked.has_overlap([p.id for p in packs], slot.starts_at, slot.ends_at):
            raise ConflictError(
                "member_already_booked", "This member already has a session at this time."
            )
