from collections.abc import Collection
from uuid import UUID

from app.billing.memberships import MembershipState, MembershipSummary
from app.core.clock import manila_today
from app.core.database import SessionDep

from ..schemas import RenewalRead
from ._day_range import ONE_DAY, DayRange
from ._directories import MembershipsDep, UsersDep

RENEWAL_LIMIT = 5


class MembershipOverview:
    """How many members are in each state, who is due for renewal, and who renewed on time."""

    def __init__(
        self, session: SessionDep, memberships: MembershipsDep, users: UsersDep
    ) -> None:
        self.session = session
        self.memberships = memberships
        self.users = users

    async def count(self) -> dict[str, int]:
        """Return the member counts under the names the dashboards use."""
        today = manila_today()
        running = await self.memberships.count_running_on(today)
        before = await self.memberships.count_running_on(today.replace(day=1) - ONE_DAY)
        counts = await self.memberships.count_by_state()
        return {
            "running_members": running,
            "running_members_change": running - before,
            **{f"{state}_members": counts.get(state, 0) for state in MembershipState},
        }

    async def renewed_on_time_percent(self, month: DayRange) -> int | None:
        """Return the share of the memberships that ended this month and were renewed on time.

        On time means no day without one: the next membership starts the day after the old one
        ends. One that ends today is still running, so it is not counted yet.
        """
        ended = await self.memberships.list_ended_between(
            month.starts_on, manila_today() - ONE_DAY
        )
        if not ended:
            return None
        # The next membership either ended this month too, or is the one running now
        current = await self.memberships.current_for({item.member_user_id for item in ended})
        starts = {(item.member_user_id, item.starts_on) for item in (*ended, *current.values())}
        on_time = sum((item.member_user_id, item.ends_on + ONE_DAY) in starts for item in ended)
        return round(on_time / len(ended) * 100)

    async def current_in(self, *states: MembershipState) -> dict[UUID, MembershipSummary]:
        """Return the current membership of every member in one of the states, by member."""
        member_ids: set[UUID] = set()
        for state in states:
            member_ids.update(
                await self.session.scalars(self.memberships.member_ids_in_state(state))
            )
        return await self.memberships.current_for(member_ids) if member_ids else {}

    async def list_due(self) -> list[RenewalRead]:
        """Return the members whose end date is nearest to today, the earliest first."""
        due = await self.current_in(MembershipState.EXPIRING, MembershipState.EXPIRED)
        today = manila_today()
        nearest = sorted(due.values(), key=lambda membership: abs(membership.ends_on - today))
        return await self._with_people(nearest[:RENEWAL_LIMIT])

    async def _with_people(self, due: Collection[MembershipSummary]) -> list[RenewalRead]:
        people = await self.users.get_many([membership.member_user_id for membership in due])
        return [
            RenewalRead(
                member_id=person.id,
                name=person.name,
                contact_number=person.contact_number,
                package_name=membership.package_name,
                ends_on=membership.ends_on,
                state=membership.state,
            )
            for membership in sorted(due, key=lambda membership: membership.ends_on)
            if (person := people.get(membership.member_user_id))
        ]
