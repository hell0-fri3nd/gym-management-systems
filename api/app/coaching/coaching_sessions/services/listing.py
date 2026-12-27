from datetime import timedelta
from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import ColumnElement, false, func, or_, select, true

from app.billing.coaching_packs import CoachingPackDirectory
from app.core.clock import at_manila
from app.core.database import SessionDep
from app.core.pagination import Page
from app.core.security import CurrentUser, Role, has_role

from ..models import CoachingSession
from ..schemas import SessionFilters, SessionRead
from .reads import SessionReads


class CoachingSessionService:
    """The sessions the signed-in user may see."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        packs: Annotated[CoachingPackDirectory, Depends()],
        reads: Annotated[SessionReads, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.packs = packs
        self.reads = reads

    async def list_sessions(self, filters: SessionFilters) -> Page[SessionRead]:
        """List sessions: a member's or a coach's own, all of them for Staff and Admin.

        Filters are added to that rule, so a member the user may not see gives an empty page.
        """
        conditions = [await self._is_visible(), *_matches(filters)]
        if filters.member_user_id:
            conditions.append(await self._is_booked_by(filters.member_user_id))
        total = await self.session.scalar(
            select(func.count()).select_from(CoachingSession).where(*conditions)
        )
        starts_at = CoachingSession.starts_at
        order = starts_at.desc() if filters.sort.startswith("-") else starts_at.asc()
        rows = await self.session.scalars(
            select(CoachingSession)
            .where(*conditions)
            .order_by(order, CoachingSession.id)
            .offset(filters.offset)
            .limit(filters.size)
        )
        items = await self.reads.describe_many(rows.all())
        return Page(items=items, page=filters.page, size=filters.size, total=total or 0)

    async def _is_visible(self) -> ColumnElement[bool]:
        if has_role(self.user, Role.STAFF, Role.ADMIN):
            return true()
        visible: list[ColumnElement[bool]] = [false()]
        if has_role(self.user, Role.COACH):
            visible.append(CoachingSession.coach_user_id == self.user.id)
        if has_role(self.user, Role.MEMBER):
            visible.append(await self._is_booked_by(self.user.id))
        return or_(*visible)

    async def _is_booked_by(self, member_id: UUID) -> ColumnElement[bool]:
        packs = await self.packs.list_for_member(member_id)
        return CoachingSession.coaching_pack_id.in_([pack.id for pack in packs])


def _matches(filters: SessionFilters) -> list[ColumnElement[bool]]:
    conditions: list[ColumnElement[bool]] = []
    if filters.from_date:
        conditions.append(CoachingSession.starts_at >= at_manila(filters.from_date))
    if filters.to_date:
        day_after = filters.to_date + timedelta(days=1)
        conditions.append(CoachingSession.starts_at < at_manila(day_after))
    if filters.status:
        conditions.append(CoachingSession.status == filters.status)
    return conditions
