from typing import Annotated

from fastapi import Depends

from app.coaching.coaching_sessions import (
    NewSession,
    SessionRead,
    SessionScheduling,
    audit_refusal,
)
from app.core.database import SessionDep

from ..schemas import SessionCreate
from .booking_rules import BookingRules
from .pack_access import PackAccess


class ReservationService:
    """Books a coach's open time with a session from a pack."""

    def __init__(
        self,
        session: SessionDep,
        packs: Annotated[PackAccess, Depends()],
        rules: Annotated[BookingRules, Depends()],
        scheduling: Annotated[SessionScheduling, Depends()],
    ) -> None:
        self.session = session
        self.packs = packs
        self.rules = rules
        self.scheduling = scheduling

    async def reserve(self, body: SessionCreate) -> SessionRead:
        """Reserve the time. Members for themselves, coaches for their clients, Staff for anyone.

        Raises `NotFoundError` for a pack this person may not use, `ConflictError` when a
        booking rule refuses it or the time is taken.
        """
        async with audit_refusal(
            "coaching_session.create", body.coaching_pack_id, "coaching_packs"
        ):
            # The lock keeps the pack's last session from being booked twice
            pack = await self.packs.lock(body.coaching_pack_id)
            slot = await self.rules.check(pack, body)
            read = await self.scheduling.schedule(
                NewSession(
                    coaching_pack_id=pack.id,
                    coach_user_id=slot.coach_user_id,
                    starts_at=slot.starts_at,
                    ends_at=slot.ends_at,
                    type=body.type,
                )
            )
        await self.session.commit()
        return read
