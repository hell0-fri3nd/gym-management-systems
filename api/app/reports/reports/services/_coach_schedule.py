from collections.abc import Collection
from uuid import UUID

from app.coaching.coaching_sessions import SessionStatus, SessionSummary
from app.core.clock import manila_today, utc_now

from ..schemas import CoachScheduleRead, CoachSessionRead
from ._day_range import ONE_DAY, DayRange
from ._directories import MembershipsDep, SessionsDep, UsersDep


class CoachSchedule:
    """A coach's own sessions: today, the next one, and how many this week and last week."""

    def __init__(
        self, sessions: SessionsDep, memberships: MembershipsDep, users: UsersDep
    ) -> None:
        self.sessions = sessions
        self.memberships = memberships
        self.users = users

    async def read(self, coach_id: UUID, client_ids: Collection[UUID]) -> CoachScheduleRead:
        """Return the schedule. Only `client_ids`, the clients of today, show a membership."""
        today = DayRange(manila_today(), manila_today())
        week = DayRange.week_of(today.starts_on)
        last_week = DayRange.week_of(week.starts_on - ONE_DAY)
        next_week = DayRange.week_of(week.ends_on + ONE_DAY)
        found = await self.sessions.list_for_coach(coach_id, last_week.starts_at, next_week.ends_at)
        kept = [item for item in found if item.status != SessionStatus.CANCELLED]
        todays = [item for item in kept if item.starts_at in today]
        upcoming = _find_next(kept)
        reads = await self._to_reads([*todays, *upcoming], client_ids)
        return CoachScheduleRead(
            sessions_today=len(todays),
            sessions_done_today=sum(item.status == SessionStatus.DONE for item in todays),
            sessions_this_week=sum(item.starts_at in week for item in kept),
            sessions_last_week=sum(item.starts_at in last_week for item in kept),
            next_session=reads[upcoming[0].id] if upcoming else None,
            today=[reads[item.id] for item in todays],
        )

    async def _to_reads(
        self, sessions: Collection[SessionSummary], client_ids: Collection[UUID]
    ) -> dict[UUID, CoachSessionRead]:
        member_ids = {item.member_user_id for item in sessions}
        people = await self.users.get_many(member_ids)
        memberships = await self.memberships.current_for(member_ids & set(client_ids))
        return {
            item.id: CoachSessionRead(
                id=item.id,
                member_id=item.member_user_id,
                member_name=person.name if person else None,
                starts_at=item.starts_at,
                ends_at=item.ends_at,
                type=item.type,
                status=SessionStatus(item.status),
                membership_state=membership.state if membership else None,
            )
            for item in sessions
            for person in (people.get(item.member_user_id),)
            for membership in (memberships.get(item.member_user_id),)
        }


def _find_next(sessions: Collection[SessionSummary]) -> list[SessionSummary]:
    """Return the next scheduled session in a list of one, or an empty list."""
    now = utc_now()
    ahead = (
        item
        for item in sessions
        if item.status == SessionStatus.SCHEDULED and item.starts_at > now
    )
    return sorted(ahead, key=lambda item: item.starts_at)[:1]
