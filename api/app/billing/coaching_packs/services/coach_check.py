from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.core.exceptions import InvalidValueError
from app.core.security import Role
from app.identity.users import UserDirectory, UserSummary


class CoachCheck:
    """Says who may be given a pack."""

    def __init__(self, users: Annotated[UserDirectory, Depends()]) -> None:
        self.users = users

    async def require_active(self, coach_id: UUID) -> UserSummary:
        """Return the coach. Raises `InvalidValueError` unless they are an active coach."""
        coach = await self.users.get(coach_id)
        if coach is None or not coach.is_active or Role.COACH not in coach.roles:
            raise InvalidValueError(
                "coach_not_available", "Choose an active coach.", "coach_user_id"
            )
        return coach
