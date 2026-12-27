from uuid import UUID

from sqlalchemy import select
from sqlalchemy.exc import IntegrityError

from app.core.audit import AuditEntry, record
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.exceptions import ConflictError, NotFoundError

from ..models import Guest
from ..schemas import GuestCreate


class GuestService:
    """Saves guests. The public form uses it too, so it takes no user.

    Nothing here commits: a guest is saved in the transaction of the visit that needs it.
    """

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def create(self, details: GuestCreate) -> UUID:
        """Save a new guest and return the id.

        Raises `ConflictError` when the email or the contact number is taken.
        """
        guest = Guest(
            name=details.name,
            email=details.email,
            contact_number=details.contact_number,
            consented_at=utc_now(),
        )
        self.session.add(guest)
        try:
            await self.session.flush()
        except IntegrityError as error:
            raise ConflictError(
                "guest_already_exists", "This email or contact number is already saved."
            ) from error
        self._record("guest.create", guest, ["name", "email", "contact_number", "consented_at"])
        return guest.id

    async def update(self, guest_id: UUID, details: GuestCreate) -> None:
        """Correct a guest's name and contact number, as typed by Staff. Raises `NotFoundError`."""
        guest = await self._get(guest_id)
        typed = {
            "name": details.name,
            "contact_number": details.contact_number or guest.contact_number,
        }
        changed = [field for field, value in typed.items() if getattr(guest, field) != value]
        if not changed:
            return
        for field in changed:
            setattr(guest, field, typed[field])
        await self.session.flush()
        self._record("guest.update", guest, changed)

    async def link_member(self, guest_id: UUID, member_user_id: UUID) -> None:
        """Say which member a guest turned out to be. Raises `NotFoundError`, `ConflictError`."""
        guest = await self._get(guest_id)
        if guest.member_user_id == member_user_id:
            return
        if guest.member_user_id is not None:
            raise ConflictError("guest_already_linked", "This guest is already another member.")
        guest.member_user_id = member_user_id
        await self.session.flush()
        change = {"member_user_id": {"before": None, "after": str(member_user_id)}}
        record(
            self.session,
            AuditEntry(
                action="guest.link_member",
                target_type="guests",
                target_id=guest.id,
                target_label=guest.name,
                changes=change,
            ),
        )

    async def _get(self, guest_id: UUID) -> Guest:
        statement = select(Guest).where(Guest.id == guest_id).with_for_update()
        if (guest := await self.session.scalar(statement)) is None:
            raise NotFoundError("guest_not_found", "Guest not found.")
        return guest

    def _record(self, action: str, guest: Guest, fields: list[str]) -> None:
        # The names of the fields only: the values are personal and are in the guest's row
        entry = AuditEntry(
            action=action,
            target_type="guests",
            target_id=guest.id,
            target_label=guest.name,
            changes={"fields": fields},
        )
        record(self.session, entry)
