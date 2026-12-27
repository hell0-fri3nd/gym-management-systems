from collections.abc import Collection
from dataclasses import dataclass
from datetime import datetime
from uuid import UUID

from app.attendance.guests import GuestDirectory
from app.attendance.visit_events import Visit, VisitReader
from app.core.database import SessionDep


@dataclass(frozen=True, slots=True, kw_only=True)
class VisitSummary:
    """`person_type` is `member` or `guest`. `state` and `method` are the values the API returns."""

    visit_id: UUID
    person_type: str | None
    person_id: UUID | None
    name: str
    contact_number: str | None
    method: str
    state: str
    checked_in_at: datetime | None
    checked_out_at: datetime | None
    handled_by_user_id: UUID | None


class VisitDirectory:
    """Reads visits for other domains. Undone visits and people who only waited are left out."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session
        self.reader = VisitReader(session)

    async def list_between(self, starts_at: datetime, ends_at: datetime) -> list[VisitSummary]:
        """Return the visits checked in from `starts_at` until before `ends_at`."""
        return [_summarize(visit) for visit in await self.reader.list_between(starts_at, ends_at)]

    async def list_for_person(self, person_ids: Collection[UUID]) -> list[VisitSummary]:
        """Return every visit of these members and guests, a member's from before joining too."""
        guests = await GuestDirectory(self.session).list_for_members(person_ids)
        ids = {*person_ids, *(guest.id for guest in guests)}
        return [_summarize(visit) for visit in await self.reader.list_for_people(ids)]


def _summarize(visit: Visit) -> VisitSummary:
    person = visit.person
    return VisitSummary(
        visit_id=visit.id,
        person_type=("member" if person.is_member else "guest") if person else None,
        person_id=person.id if person else None,
        name=visit.name,
        contact_number=visit.contact_number,
        method=visit.method,
        state=visit.state.value,
        checked_in_at=visit.checked_in_at,
        checked_out_at=visit.checked_out_at,
        handled_by_user_id=visit.handled_by_user_id,
    )
