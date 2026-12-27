from uuid import UUID, uuid4

from app.attendance.guests import GuestCreate
from app.attendance.visit_events import Person, PersonType
from app.attendance.visits import AdmissionDep

from ..schemas import PublicVisitCreate
from ._name_match import is_same_name


class FormIdentification:
    """Finds out who sent the attendance form."""

    def __init__(self, admission: AdmissionDep) -> None:
        self.admission = admission
        self.people = admission.people

    async def identify(self, form: PublicVisitCreate) -> tuple[Person | None, bool]:
        """Return whose email and name these are, and whether they may go straight in.

        No person while the name does not match the email, or the number is saved for someone
        else: Staff find out.
        """
        # Every path asks the same questions, whatever the first answer is
        saved = await self.people.saved.with_email(form.email)
        number_owner = await self.people.saved.with_number(form.contact_number)
        member = saved.member
        has_membership = await self.admission.has_membership(member.id if member else uuid4())
        is_number_taken = number_owner.is_someone_else(saved)
        if member is not None:
            if is_number_taken or not is_same_name(form.name, member.name):
                return None, False
            person = Person(type=PersonType.MEMBER, id=member.id, name=form.name)
            return person, has_membership and member.is_active
        if saved.guest is not None:
            is_match = not is_number_taken and is_same_name(form.name, saved.guest.name)
            guest_id = saved.guest.id
        else:
            is_match = not is_number_taken
            guest_id = await self._save_guest(form, has_number=is_match)
        person = Person(type=PersonType.GUEST, id=guest_id, name=form.name)
        return person if is_match else None, False

    async def _save_guest(self, form: PublicVisitCreate, *, has_number: bool) -> UUID:
        """Save a new guest, so Staff can sell them a day pass. Without a number of someone else."""
        details = GuestCreate.model_validate(form.model_dump(exclude={"qr_code"}))
        if not has_number:
            details = details.model_copy(update={"contact_number": None})
        return await self.people.guest_service.create(details)
