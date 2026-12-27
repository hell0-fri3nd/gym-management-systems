from collections import defaultdict
from collections.abc import Collection
from uuid import UUID

from ..schemas import ClientRead
from ._directories import MembershipsDep, SessionsDep, UsersDep
from ._pack_balances import PackBalance


class CoachClients:
    """The members who still have sessions with a coach."""

    def __init__(
        self, memberships: MembershipsDep, users: UsersDep, sessions: SessionsDep
    ) -> None:
        self.memberships = memberships
        self.users = users
        self.sessions = sessions

    async def list_open(self, balances: Collection[PackBalance]) -> list[ClientRead]:
        """Return the clients with sessions left, the fewest first."""
        by_member: defaultdict[UUID, list[PackBalance]] = defaultdict(list)
        for balance in balances:
            by_member[balance.pack.member_user_id].append(balance)
        people = await self.users.get_many(by_member.keys())
        memberships = await self.memberships.current_for(by_member.keys())
        last_done = await self.sessions.last_done_by_pack([item.pack.id for item in balances])
        clients = [
            ClientRead(
                member_id=person.id,
                name=person.name,
                membership_state=membership.state if membership else None,
                sessions_left=sum(item.sessions_left for item in open_packs),
                session_count=sum(item.pack.session_count for item in open_packs),
                # A finished pack may hold the last session, so every pack is looked at
                last_session_at=max(
                    (last_done[item.pack.id] for item in packs if item.pack.id in last_done),
                    default=None,
                ),
            )
            for member_id, packs in by_member.items()
            if (open_packs := [item for item in packs if item.sessions_left])
            if (person := people.get(member_id))
            for membership in (memberships.get(member_id),)
        ]
        return sorted(clients, key=lambda client: (client.sessions_left, client.name))
