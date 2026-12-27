from uuid import UUID

from app.attendance.guests import GuestCreate, GuestDirectoryDep, GuestServiceDep
from app.attendance.visit_events import Person, PersonType, Visit
from app.core.exceptions import ConflictError, NotFoundError
from app.core.security import Role
from app.identity.users import UserSummary

from ._shared import UserDirectoryDep


class VisitPeople:
    """Finds who a visit belongs to, on behalf of Staff."""

    def __init__(
        self, users: UserDirectoryDep, guests: GuestDirectoryDep, guest_service: GuestServiceDep
    ) -> None:
        self.users = users
        self.guests = guests
        self.guest_service = guest_service

    async def get_member(self, member_user_id: UUID) -> UserSummary:
        """Return the member. Raises `NotFoundError`."""
        user = await self.users.get(member_user_id)
        if user is None or Role.MEMBER not in user.roles:
            raise NotFoundError("member_not_found", "Member not found.")
        return user

    async def save_guest(self, details: GuestCreate) -> Person:
        """Save a walk-in, or correct the guest already saved with this number.

        Raises `ConflictError` when the number is a member's. Call it under the number's lock.
        """
        owner = await self.users.find_by_contact_number(details.contact_number)
        if owner is not None and Role.MEMBER in owner.roles:
            raise ConflictError(
                "contact_number_is_a_members", "This is a member's number. Search their name."
            )
        guest = await self.guests.find_by_contact_number(details.contact_number)
        if guest is None:
            guest_id = await self.guest_service.create(details)
        else:
            guest_id = guest.id
            await self.guest_service.update(guest_id, details)
        return Person(type=PersonType.GUEST, id=guest_id, name=details.name)

    async def confirm(self, visit: Visit, member: UserSummary | None) -> Person:
        """Return whose visit it is, now that Staff looked. Links a guest to the member named.

        Raises `ConflictError` when the visit is another member's, or the name matches nobody yet.
        """
        if member is None:
            return visit.person or await self._get_guest_with_number(visit)
        if visit.person and visit.person.is_member and visit.person.id != member.id:
            raise ConflictError("visit_of_another_member", "This visit is another member's.")
        if visit.person and not visit.person.is_member:
            await self.guest_service.link_member(visit.person.id, member.id)
        return as_person(member)

    async def _get_guest_with_number(self, visit: Visit) -> Person:
        owner = await self.users.find_by_contact_number(visit.contact_number)
        guest = await self.guests.find_by_contact_number(visit.contact_number)
        if guest is None or (owner is not None and Role.MEMBER in owner.roles):
            raise ConflictError(
                "person_not_confirmed", "The name doesn't match the number. Choose the member."
            )
        return Person(type=PersonType.GUEST, id=guest.id, name=guest.name)


def as_person(member: UserSummary) -> Person:
    """Return the member as the person of a visit."""
    return Person(type=PersonType.MEMBER, id=member.id, name=member.name)
