from collections.abc import Iterable, Sequence
from uuid import UUID

from app.attendance.guests import GuestDirectoryDep
from app.attendance.visit_events import Visit
from app.core.security import Role

from ..schemas import VisitPersonRead, VisitRead
from ..schemas.responses import VisitMembershipRead
from ._mapping import for_member, to_handler, to_person, to_warning
from ._shared import MembershipDirectoryDep, UserDirectoryDep


class VisitPresenter:
    """Turns visits into answers for Staff, with the names and memberships of other domains."""

    def __init__(
        self,
        users: UserDirectoryDep,
        guests: GuestDirectoryDep,
        memberships: MembershipDirectoryDep,
    ) -> None:
        self.users = users
        self.guests = guests
        self.memberships = memberships

    async def for_staff(
        self, visits: Sequence[Visit], visits_today: Sequence[Visit] = ()
    ) -> list[VisitRead]:
        """Return everything Staff may see. `visits_today` are searched for repeat check-ins."""
        names = await self._read_names(visits)
        memberships = await self._read_memberships(visits)
        return [
            for_member(visit).model_copy(
                update={
                    "contact_number": visit.contact_number,
                    "leave_requested_at": visit.leave_requested_at,
                    "person": to_person(visit.person, names),
                    "number_owner": await self._find_number_owner(visit),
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

    async def _find_number_owner(self, visit: Visit) -> VisitPersonRead | None:
        if visit.person is not None or not visit.is_open:
            return None
        user = await self.users.find_by_contact_number(visit.contact_number)
        if user is not None and Role.MEMBER in user.roles:
            return VisitPersonRead(type="member", id=user.id, name=user.name)
        guest = await self.guests.find_by_contact_number(visit.contact_number)
        return VisitPersonRead(type="guest", id=guest.id, name=guest.name) if guest else None
