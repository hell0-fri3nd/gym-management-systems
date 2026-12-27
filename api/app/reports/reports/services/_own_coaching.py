from typing import Annotated
from uuid import UUID

from fastapi import Depends

from ..schemas import OwnCoachingPack, OwnSession
from ._directories import SessionsDep, UsersDep
from ._pack_balances import PackBalances


class OwnCoaching:
    """A member's coaching packs that still have sessions, and their next session."""

    def __init__(
        self,
        balances: Annotated[PackBalances, Depends()],
        users: UsersDep,
        sessions: SessionsDep,
    ) -> None:
        self.balances = balances
        self.users = users
        self.sessions = sessions

    async def list_open(self, member_id: UUID) -> list[OwnCoachingPack]:
        balances = [
            balance
            for balance in await self.balances.for_member(member_id)
            if balance.sessions_left
        ]
        coaches = await self.users.get_many({balance.pack.coach_user_id for balance in balances})
        return [
            OwnCoachingPack(
                id=balance.pack.id,
                package_name=balance.pack.package_name,
                coach_name=coach.name if coach else None,
                sessions_left=balance.sessions_left,
                session_count=balance.pack.session_count,
            )
            for balance in balances
            for coach in (coaches.get(balance.pack.coach_user_id),)
        ]

    async def next_session(self, member_id: UUID) -> OwnSession | None:
        if (session := await self.sessions.next_for_member(member_id)) is None:
            return None
        coach = await self.users.get(session.coach_user_id)
        return OwnSession(
            id=session.id,
            coach_name=coach.name if coach else None,
            starts_at=session.starts_at,
            ends_at=session.ends_at,
            type=session.type,
        )
