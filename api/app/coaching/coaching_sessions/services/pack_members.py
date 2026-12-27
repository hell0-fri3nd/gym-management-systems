from collections.abc import Collection
from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.billing.coaching_packs import CoachingPackDirectory


class PackMembers:
    """Whose pack it is. A session does not store its member."""

    def __init__(self, packs: Annotated[CoachingPackDirectory, Depends()]) -> None:
        self.packs = packs

    async def members_of(self, pack_ids: Collection[UUID]) -> dict[UUID, UUID]:
        """Return the member's id for each pack."""
        packs = await self.packs.get_many(pack_ids)
        return {pack_id: pack.member_user_id for pack_id, pack in packs.items()}
