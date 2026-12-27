from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.billing.coaching_packs import CoachingPackDirectoryDep, CoachingPackSummary
from app.coaching.coaching_sessions import SessionUsage
from app.core.exceptions import NotFoundError
from app.core.pagination import Page
from app.core.security import CurrentUser, Role, has_role
from app.identity.users import UserDirectory

from ..schemas import MemberPackListParams, MemberPackRead


class MemberPackService:
    """The coaching packs a member bought, and the sessions left on each."""

    def __init__(
        self,
        user: CurrentUser,
        packs: CoachingPackDirectoryDep,
        usage: Annotated[SessionUsage, Depends()],
        users: Annotated[UserDirectory, Depends()],
    ) -> None:
        self.user = user
        self.packs = packs
        self.usage = usage
        self.users = users

    async def list(self, member_id: UUID, params: MemberPackListParams) -> Page[MemberPackRead]:
        """Return one page. Raises `NotFoundError` for someone else's, except to Staff, Admins."""
        may_see = self.user.id == member_id or has_role(self.user, Role.STAFF, Role.ADMIN)
        if not may_see or await self.users.get(member_id) is None:
            raise NotFoundError("member_not_found", "Member not found.")

        # One member has few packs, so the page is cut here
        packs = await self.packs.list_for_member(member_id)
        if not params.sort.startswith("-"):
            packs.reverse()
        page = packs[params.offset : params.offset + params.size]
        used = await self.usage.used_counts([pack.id for pack in page])
        coaches = await self.users.get_many({pack.coach_user_id for pack in page})
        items = []
        for pack in page:
            coach = coaches.get(pack.coach_user_id)
            items.append(_read(pack, coach.name if coach else None, used.get(pack.id, 0)))
        return Page(items=items, page=params.page, size=params.size, total=len(packs))


def _read(pack: CoachingPackSummary, coach_name: str | None, used: int) -> MemberPackRead:
    return MemberPackRead(
        id=pack.id,
        coach_user_id=pack.coach_user_id,
        coach_name=coach_name,
        package_name=pack.package_name,
        session_count=pack.session_count,
        sessions_left=0 if pack.is_cancelled else max(pack.session_count - used, 0),
        is_cancelled=pack.is_cancelled,
        created_at=pack.created_at,
    )
