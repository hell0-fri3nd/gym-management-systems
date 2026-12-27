from uuid import UUID

from app.attendance.guests import GuestCreate, GuestDirectoryDep, GuestServiceDep
from app.attendance.visit_events import Person, PersonType, Visit
from app.core.exceptions import ConflictError, NotFoundError
from app.core.security import Role
from app.identity.users import UserSummary

from ._shared import UserDirectoryDep
from .saved_people import SavedPeopleDep


class VisitPeople:
    """Finds who a visit belongs to, on behalf of Staff."""

    def __init__(
        self,
        users: UserDirectoryDep,
        guests: GuestDirectoryDep,
        guest_service: GuestServiceDep,
        saved: SavedPeopleDep,
    ) -> None:
        self.users = users
        self.guests = guests
        self.guest_service = guest_service
        self.saved = saved

    async def get_member(self, member_user_id: UUID) -> UserSummary:
        """Return the member. Raises `NotFoundError`."""
        user = await self.users.get(member_user_id)
        if user is None or Role.MEMBER not in user.roles:
            raise NotFoundError("member_not_found", "Member not found.")
        return user

    async def save_guest(self, details: GuestCreate) -> Person:
        """Save a walk-in, or correct the guest already saved with this email.

        Raises `ConflictError` when the email is a member's, or the number someone else's. Call
        it under the lock on both.
        """
        saved = await self.saved.with_email(details.email)
        if saved.member is not None:
            raise ConflictError(
                "email_is_a_members", "This is a member's email. Search their name."
            )
        number_owner = await self.saved.with_number(details.contact_number)
        if number_owner.is_someone_else(saved):
            raise ConflictError(
                "contact_number_taken", "This contact number is saved for someone else."
            )
        if saved.guest is None:
            guest_id = await self.guest_service.create(details)
        else:
            guest_id = saved.guest.id
            await self.guest_service.update(guest_id, details)
        return Person(type=PersonType.GUEST, id=guest_id, name=details.name)

    async def confirm(self, visit: Visit, member: UserSummary | None) -> Person:
        """Return whose visit it is, now that Staff looked. Links a guest to the member named.

        Raises `ConflictError` when the visit is another member's, or the name matches nobody yet.
        """
        if member is None:
            return visit.person or await self._get_guest_with_email(visit)
        if visit.person and visit.person.is_member and visit.person.id != member.id:
            raise ConflictError("visit_of_another_member", "This visit is another member's.")
        if visit.person and not visit.person.is_member:
            await self.guest_service.link_member(visit.person.id, member.id)
        return as_person(member)

    async def _get_guest_with_email(self, visit: Visit) -> Person:
        saved = await self.saved.with_email(visit.email)
        if saved.guest is None or saved.member is not None:
            raise ConflictError(
                "person_not_confirmed", "The name doesn't match the email. Choose the member."
            )
        return Person(type=PersonType.GUEST, id=saved.guest.id, name=saved.guest.name)


def as_person(member: UserSummary) -> Person:
    """Return the member as the person of a visit."""
    return Person(type=PersonType.MEMBER, id=member.id, name=member.name)
