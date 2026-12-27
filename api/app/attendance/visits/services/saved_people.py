from dataclasses import dataclass
from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.attendance.guests import GuestDirectoryDep, GuestSummary
from app.core.security import Role
from app.identity.users import UserSummary

from ._shared import UserDirectoryDep


@dataclass(frozen=True, slots=True, kw_only=True)
class SavedPerson:
    """The account and the guest saved with one email, or with one contact number."""

    user: UserSummary | None = None
    guest: GuestSummary | None = None

    @property
    def member(self) -> UserSummary | None:
        return self.user if self.user and Role.MEMBER in self.user.roles else None

    @property
    def ids(self) -> set[UUID]:
        """Return every id of this person, with the member a guest turned out to be."""
        guest_ids = (self.guest.id, self.guest.member_user_id) if self.guest else ()
        return {it for it in (self.user.id if self.user else None, *guest_ids) if it}

    def is_someone_else(self, other: "SavedPerson") -> bool:
        """Say whether somebody is saved here, and it is not the other person."""
        return bool(self.ids) and self.ids.isdisjoint(other.ids)


class SavedPeople:
    """Finds who an email or a contact number is saved for."""

    def __init__(self, users: UserDirectoryDep, guests: GuestDirectoryDep) -> None:
        self.users = users
        self.guests = guests

    async def with_email(self, email: str | None) -> SavedPerson:
        """Return who has this email. Empty when nobody does, or without an email."""
        if email is None:
            return SavedPerson()
        return SavedPerson(
            user=await self.users.find_by_email(email),
            guest=await self.guests.find_by_email(email),
        )

    async def with_number(self, contact_number: str | None) -> SavedPerson:
        """Return who has this number. Empty when nobody does, or without a number."""
        if contact_number is None:
            return SavedPerson()
        return SavedPerson(
            user=await self.users.find_by_contact_number(contact_number),
            guest=await self.guests.find_by_contact_number(contact_number),
        )


SavedPeopleDep = Annotated[SavedPeople, Depends()]
