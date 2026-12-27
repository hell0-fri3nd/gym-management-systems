from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.core.exceptions import InvalidValueError, NotFoundError
from app.core.pagination import Page, PageParams
from app.core.security import CurrentUser, Role
from app.identity.users import UserDirectory

from ..schemas import CoachRead, SlotRange, SlotRead
from ._shared import is_active_coach, paginate
from .slots import SlotDirectory

MAX_DAYS = 31


class CoachService:
    """What any signed-in person may see of the coaches."""

    def __init__(
        self,
        user: CurrentUser,
        users: Annotated[UserDirectory, Depends()],
        slots: Annotated[SlotDirectory, Depends()],
    ) -> None:
        self.user = user
        self.users = users
        self.slots = slots

    async def list_coaches(self, params: PageParams) -> Page[CoachRead]:
        """List active coaches by name, without contact details."""
        coaches = sorted(await self.users.list_with_role(Role.COACH), key=lambda coach: coach.name)
        reads = [CoachRead(id=c.id, name=c.name, specialty=c.specialty) for c in coaches]
        return paginate(reads, params)

    async def list_slots(self, coach_id: UUID, days: SlotRange) -> list[SlotRead]:
        """List a coach's times. Raises `NotFoundError`, or `InvalidValueError` for the range."""
        if not 0 <= (days.to_date - days.from_date).days < MAX_DAYS:
            raise InvalidValueError(
                "invalid_date_range", f"Choose 1 to {MAX_DAYS} days, in order.", "to_date"
            )
        if not is_active_coach(await self.users.get(coach_id)):
            raise NotFoundError("coach_not_found", "Coach not found.")
        slots = await self.slots.list_slots(coach_id, days.from_date, days.to_date)
        return [SlotRead.model_validate(slot) for slot in slots]
