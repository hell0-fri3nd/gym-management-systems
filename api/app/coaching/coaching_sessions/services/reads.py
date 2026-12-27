from collections.abc import Sequence
from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.identity.users import UserDirectory

from ..models import CoachingSession
from ..schemas import SessionRead
from ..values import SessionStatus
from .pack_members import PackMembers


class SessionReads:
    """Turns session rows into what a caller may see, with the names of both people."""

    def __init__(
        self,
        members: Annotated[PackMembers, Depends()],
        users: Annotated[UserDirectory, Depends()],
    ) -> None:
        self.members = members
        self.users = users

    async def describe(self, row: CoachingSession) -> SessionRead:
        """Return one session with its names."""
        (read,) = await self.describe_many([row])
        return read

    async def describe_many(self, rows: Sequence[CoachingSession]) -> list[SessionRead]:
        """Return the sessions with their names, in the same order."""
        members = await self.members.members_of({row.coaching_pack_id for row in rows})
        people = {*members.values(), *(row.coach_user_id for row in rows)}
        names = {id_: user.name for id_, user in (await self.users.get_many(people)).items()}
        return [_to_read(row, members.get(row.coaching_pack_id), names) for row in rows]


def _to_read(row: CoachingSession, member_id: UUID | None, names: dict[UUID, str]) -> SessionRead:
    return SessionRead(
        id=row.id,
        coaching_pack_id=row.coaching_pack_id,
        coach_user_id=row.coach_user_id,
        coach_name=names.get(row.coach_user_id),
        member_user_id=member_id,
        member_name=names.get(member_id) if member_id else None,
        starts_at=row.starts_at,
        ends_at=row.ends_at,
        type=row.type,
        status=SessionStatus(row.status),
        cancelled_at=row.cancelled_at,
        is_returned=row.is_returned,
        created_at=row.created_at,
    )
