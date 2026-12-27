from collections import defaultdict
from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.billing.coaching_packs import CoachingPackSummary
from app.billing.memberships import MembershipDirectory
from app.coaching.coaching_sessions import SessionUsage
from app.identity.users import UserDirectory

from ..schemas import ClientRead


class ClientDetails:
    """What a coach may know about their clients, from the domains that own it."""

    def __init__(
        self,
        users: Annotated[UserDirectory, Depends()],
        memberships: Annotated[MembershipDirectory, Depends()],
        usage: Annotated[SessionUsage, Depends()],
    ) -> None:
        self.users = users
        self.memberships = memberships
        self.usage = usage

    async def describe(self, packs: list[CoachingPackSummary]) -> list[ClientRead]:
        """Return one client per member, by name."""
        packs_by_member: defaultdict[UUID, list[CoachingPackSummary]] = defaultdict(list)
        for pack in sorted(packs, key=lambda pack: pack.created_at):
            packs_by_member[pack.member_user_id].append(pack)
        used = await self.usage.used_counts([pack.id for pack in packs])
        left = {pack.id: max(0, pack.session_count - used[pack.id]) for pack in packs}
        users = await self.users.get_many(packs_by_member.keys())
        memberships = await self.memberships.current_for(packs_by_member.keys())
        clients = [
            ClientRead(
                member_user_id=member_id,
                name=users[member_id].name,
                membership_status=m.state if (m := memberships.get(member_id)) else None,
                sessions_left=sum(left[pack.id] for pack in own),
                coaching_pack_id=next((pack.id for pack in own if left[pack.id]), None),
            )
            for member_id, own in packs_by_member.items()
            if member_id in users
        ]
        return sorted(clients, key=lambda client: client.name)
