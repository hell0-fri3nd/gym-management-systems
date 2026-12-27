from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.billing.coaching_packs import CoachingPackDirectory, CoachingPackSummary
from app.core.exceptions import NotFoundError
from app.core.security import CurrentUser, Role, has_role


class PackAccess:
    """Finds and locks a pack for someone who may reserve with it."""

    def __init__(
        self, user: CurrentUser, packs: Annotated[CoachingPackDirectory, Depends()]
    ) -> None:
        self.user = user
        self.packs = packs

    async def lock(self, pack_id: UUID) -> CoachingPackSummary:
        """Lock it for its member, its coach, Staff or Admin. Raises `NotFoundError` for others."""
        pack = await self.packs.get(pack_id, for_update=True)
        if pack is None or not self._may_reserve(pack):
            raise NotFoundError("coaching_pack_not_found", "Coaching pack not found.")
        return pack

    def _may_reserve(self, pack: CoachingPackSummary) -> bool:
        return (
            has_role(self.user, Role.STAFF, Role.ADMIN)
            or (has_role(self.user, Role.MEMBER) and pack.member_user_id == self.user.id)
            or (has_role(self.user, Role.COACH) and pack.coach_user_id == self.user.id)
        )
