from collections.abc import Collection
from datetime import date, timedelta
from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.billing.memberships import MembershipState, MembershipSummary
from app.core.clock import at_manila, manila_today, utc_now

from ..schemas import InactiveMember
from ._day_range import day_of
from ._directories import UsersDep, VisitsDep
from ._membership_overview import MembershipOverview
from ._people import is_member

QUIET_DAYS = timedelta(weeks=3)


class InactiveMembers:
    """Members with a running membership and no visit in 3 weeks."""

    def __init__(
        self,
        memberships: Annotated[MembershipOverview, Depends()],
        visits: VisitsDep,
        users: UsersDep,
    ) -> None:
        self.memberships = memberships
        self.visits = visits
        self.users = users

    async def list_all(self) -> list[InactiveMember]:
        quiet_since = manila_today() - QUIET_DAYS
        running = await self.memberships.current_in(
            MembershipState.ACTIVE, MembershipState.EXPIRING
        )
        visits = await self.visits.list_between(at_manila(quiet_since), utc_now())
        came = {visit.person_id for visit in visits if is_member(visit)}
        quiet = {member_id: item for member_id, item in running.items() if member_id not in came}
        last_visits = await self._last_visits(quiet.keys())
        people = await self.users.get_many(quiet.keys())
        rows = [
            _to_row(person.name, membership, last_visits.get(member_id))
            for member_id, membership in quiet.items()
            # Someone who joined in these 3 weeks and has not come yet did not stop coming
            if member_id in last_visits or membership.starts_on <= quiet_since
            if (person := people.get(member_id))
        ]
        return sorted(rows, key=lambda row: row.last_visit_on or date.min)

    async def _last_visits(self, member_ids: Collection[UUID]) -> dict[UUID, date]:
        if not member_ids:
            return {}
        visits = await self.visits.list_for_person(member_ids)
        moments = sorted(
            (visit.checked_in_at, visit.person_id)
            for visit in visits
            if visit.checked_in_at and visit.person_id
        )
        # Sorted, so the latest visit is the one that stays
        return {person_id: day_of(moment) for moment, person_id in moments}


def _to_row(name: str, membership: MembershipSummary, last_visit: date | None) -> InactiveMember:
    return InactiveMember(
        member_id=membership.member_user_id,
        name=name,
        last_visit_on=last_visit,
        membership_ends_on=membership.ends_on,
        membership_state=membership.state,
    )
