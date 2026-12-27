from collections.abc import Collection
from dataclasses import dataclass
from uuid import UUID

from sqlalchemy import ColumnElement, select

from app.core.database import SessionDep

from ..models import Guest


@dataclass(frozen=True, slots=True, kw_only=True)
class GuestSummary:
    id: UUID
    name: str
    email: str
    contact_number: str | None
    member_user_id: UUID | None


class GuestDirectory:
    """Finds guests, for this and other domains."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def get(self, guest_id: UUID) -> GuestSummary | None:
        """Return the guest, or None when there is none with this id."""
        return next(iter(await self._find(Guest.id == guest_id)), None)

    async def get_many(self, guest_ids: Collection[UUID]) -> dict[UUID, GuestSummary]:
        """Return the guests that exist, by id."""
        if not guest_ids:
            return {}
        return {guest.id: guest for guest in await self._find(Guest.id.in_(guest_ids))}

    async def find_by_email(self, email: str) -> GuestSummary | None:
        """Return the guest with this email, in lowercase, or None."""
        return next(iter(await self._find(Guest.email == email)), None)

    async def find_by_contact_number(self, contact_number: str) -> GuestSummary | None:
        """Return the guest with this number, or None."""
        return next(iter(await self._find(Guest.contact_number == contact_number)), None)

    async def list_for_members(self, member_ids: Collection[UUID]) -> list[GuestSummary]:
        """Return the guests these members were before they joined."""
        return await self._find(Guest.member_user_id.in_(member_ids)) if member_ids else []

    async def _find(self, condition: ColumnElement[bool]) -> list[GuestSummary]:
        return [
            GuestSummary(
                id=guest.id,
                name=guest.name,
                email=guest.email,
                contact_number=guest.contact_number,
                member_user_id=guest.member_user_id,
            )
            for guest in await self.session.scalars(select(Guest).where(condition))
        ]
