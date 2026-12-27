from collections.abc import Collection
from datetime import date
from uuid import UUID

from sqlalchemy import Select, exists, func, select

from app.billing.packages import PackageDirectoryDep
from app.core.clock import manila_today
from app.core.database import SessionDep

from ..models import Membership
from ..values import MembershipState, MembershipSummary
from ._shared import includes_day, is_in_state, is_renewed, select_current
from ._summaries import summarize


class MembershipDirectory:
    """Memberships for the other resources. Ignores cancelled ones, checks no permission."""

    def __init__(self, session: SessionDep, packages: PackageDirectoryDep) -> None:
        self.session = session
        self.packages = packages

    async def get(self, membership_id: UUID) -> MembershipSummary | None:
        """Return the membership, or None when there is none or it was cancelled."""
        statement = select(Membership).where(
            Membership.id == membership_id, Membership.cancelled_at.is_(None)
        )
        return next(iter(await self._summarize(statement)), None)

    async def current_for(self, member_ids: Collection[UUID]) -> dict[UUID, MembershipSummary]:
        """Return each member's running membership, else their last one that ended.

        A member without any, or with only a future one, is not in the result.
        """
        if not member_ids:
            return {}
        statement = select_current(manila_today()).where(
            Membership.member_user_id.in_(set(member_ids))
        )
        return {summary.member_user_id: summary for summary in await self._summarize(statement)}

    async def covers(self, member_id: UUID, day: date) -> bool:
        """Say whether one of the member's memberships, running or future, includes the day."""
        statement = select(
            exists().where(Membership.member_user_id == member_id, includes_day(day))
        )
        return bool(await self.session.scalar(statement))

    async def list_ending_on(self, day: date) -> list[MembershipSummary]:
        """Return the memberships that end that day, without members who already renewed."""
        statement = select(Membership).where(
            Membership.ends_on == day,
            Membership.cancelled_at.is_(None),
            ~is_renewed(Membership.member_user_id, Membership.ends_on),
        )
        return await self._summarize(statement)

    async def list_ended_between(self, from_day: date, to_day: date) -> list[MembershipSummary]:
        """Return those whose last day is in the range, both days included, renewed or not."""
        statement = (
            select(Membership)
            .where(
                Membership.ends_on.between(from_day, to_day), Membership.cancelled_at.is_(None)
            )
            .order_by(Membership.ends_on, Membership.id)
        )
        return await self._summarize(statement)

    async def count_running_on(self, day: date) -> int:
        """Return how many members have a membership that covers the day."""
        # One member's memberships never overlap, so rows and members are the same count
        statement = select(func.count(Membership.id)).where(includes_day(day))
        return await self.session.scalar(statement) or 0

    def member_ids_in_state(self, state: MembershipState) -> Select[tuple[UUID]]:
        """Return a subquery of the members whose current membership is in this state."""
        today = manila_today()
        current = select_current(today).subquery()
        return select(current.c.member_user_id).where(
            is_in_state(current.c.ends_on, state, today)
        )

    async def count_by_state(self) -> dict[MembershipState, int]:
        """Return how many members are in each state."""
        today = manila_today()
        current = select_current(today).subquery()
        counts = [
            func.count().filter(is_in_state(current.c.ends_on, state, today))
            for state in MembershipState
        ]
        row = (await self.session.execute(select(*counts).select_from(current))).one()
        return dict(zip(MembershipState, row, strict=True))

    async def _summarize(self, statement: Select[tuple[Membership]]) -> list[MembershipSummary]:
        return await summarize(self.session, self.packages, statement)
