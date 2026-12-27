from collections.abc import Iterable, Sequence
from uuid import UUID

from app.attendance.guests import GuestDirectoryDep
from app.attendance.visit_events import Visit

from ..schemas import VisitRead
from ..schemas.responses import VisitMembershipRead
from ._mapping import for_member, to_handler, to_person, to_saved_person, to_warning
from ._shared import MembershipDirectoryDep, UserDirectoryDep
from .saved_people import SavedPeopleDep, SavedPerson


class VisitPresenter:
    """Turns visits into answers for Staff, with the names and memberships of other domains."""

    def __init__(
        self,
        users: UserDirectoryDep,
        guests: GuestDirectoryDep,
        memberships: MembershipDirectoryDep,
        saved: SavedPeopleDep,
    ) -> None:
        self.users = users
        self.guests = guests
        self.memberships = memberships
        self.saved = saved

    async def for_staff(
        self, visits: Sequence[Visit], visits_today: Sequence[Visit] = ()
    ) -> list[VisitRead]:
        """Return everything Staff may see. `visits_today` are searched for repeat check-ins."""
        names = await self._read_names(visits)
        memberships = await self._read_memberships(visits)
        owners = {visit.id: await self._find_owners(visit) for visit in visits}
        return [
            for_member(visit).model_copy(
                update={
                    "email": visit.email,
                    "contact_number": visit.contact_number,
                    "leave_requested_at": visit.leave_requested_at,
                    "person": to_person(visit.person, names),
                    "email_owner": to_saved_person(owners[visit.id][0]),
                    "number_owner": to_saved_person(owners[visit.id][1]),
                    "membership": memberships.get(visit.person.id) if visit.person else None,
                    "payment_id": visit.payment_id,
                    "handled_by": to_handler(visit.handled_by_user_id, names),
                    "warning": to_warning(visit, visits_today),
                }
            )
            for visit in visits
        ]

    async def _read_names(self, visits: Iterable[Visit]) -> dict[UUID, str]:
        people = [visit.person for visit in visits if visit.person]
        user_ids = {person.id for person in people if person.is_member}
        user_ids |= {visit.handled_by_user_id for visit in visits if visit.handled_by_user_id}
        users = await self.users.get_many(user_ids)
        guests = await self.guests.get_many({it.id for it in people if not it.is_member})
        return {found.id: found.name for found in (*users.values(), *guests.values())}

    async def _read_memberships(self, visits: Iterable[Visit]) -> dict[UUID, VisitMembershipRead]:
        ids = {
            visit.person.id
            for visit in visits
            if visit.is_open and visit.person and visit.person.is_member
        }
        current = await self.memberships.current_for(ids) if ids else {}
        return {
            member_id: VisitMembershipRead(state=membership.state, ends_on=membership.ends_on)
            for member_id, membership in current.items()
        }

    async def _find_owners(self, visit: Visit) -> tuple[SavedPerson, SavedPerson]:
        """Return whose email and whose number these are, while nobody is confirmed."""
        if visit.person is not None or not visit.is_open:
            return SavedPerson(), SavedPerson()
        return (
            await self.saved.with_email(visit.email),
            await self.saved.with_number(visit.contact_number),
        )
