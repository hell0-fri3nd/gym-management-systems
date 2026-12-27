from datetime import datetime, timedelta
from typing import Annotated

from fastapi import Depends

from app.coaching.coaches import OpenSlot, SlotDirectory
from app.core.clock import MANILA, manila_today
from app.core.security import Role
from app.identity.users import UserDirectory

from ._shared import format_short_day, format_time

DAYS_AHEAD = 7
MOST_COACHES = 5
MOST_TIMES_PER_COACH = 3


class CoachingAnswer:
    """Coaches' first names and their free times. Never who booked, and never a member."""

    def __init__(
        self,
        users: Annotated[UserDirectory, Depends()],
        slots: Annotated[SlotDirectory, Depends()],
    ) -> None:
        self.users = users
        self.slots = slots

    async def describe_free_times(self) -> str | None:
        """Return the next free times of each coach, or None when there are none."""
        today = manila_today()
        lines: list[str] = []
        for coach in await self.users.list_with_role(Role.COACH):
            slots = await self.slots.list_slots(coach.id, today, today + timedelta(days=DAYS_AHEAD))
            if free := [slot for slot in slots if not slot.is_taken][:MOST_TIMES_PER_COACH]:
                lines.append(_format_coach(coach.name, free))
            if len(lines) == MOST_COACHES:
                break
        return "\n".join(["Free coaching times:", *lines]) if lines else None


def _format_coach(name: str, slots: list[OpenSlot]) -> str:
    first_name = next(iter(name.split()), name)
    return f"Coach {first_name}: {'; '.join(_format_start(slot.starts_at) for slot in slots)}"


def _format_start(starts_at: datetime) -> str:
    at_gym = starts_at.astimezone(MANILA)
    return f"{format_short_day(at_gym.date())}, {format_time(at_gym.time())}"
