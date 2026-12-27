import secrets
from uuid import uuid4

from app.attendance.guests import GuestCreate
from app.attendance.visit_events import (
    Person,
    PersonType,
    VisitAction,
    VisitMark,
    VisitMethod,
    VisitReader,
    lock_numbers,
    record_visit,
)
from app.attendance.visits import AdmissionDep
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.exceptions import NotFoundError
from app.core.security import Role

from ..schemas import PublicVisitCreate, PublicVisitCreated
from ._limits import enforce_form_limits, steady_answer
from ._name_match import is_same_name
from ._shared import hash_visit_code, public_fields

VISIT_CODE_BYTES = 32


class PublicCheckInService:
    """Takes the attendance form, with nobody signed in."""

    def __init__(self, session: SessionDep, admission: AdmissionDep) -> None:
        self.session = session
        self.admission = admission
        self.people = admission.people
        self.reader = VisitReader(session)

    async def send_form(self, form: PublicVisitCreate) -> PublicVisitCreated:
        """Check in a member whose name and membership are right. Everyone else waits.

        Raises `RateLimitedError`. The answer never says why someone waits.
        """
        await enforce_form_limits(self.session, form.contact_number)
        async with steady_answer():
            answer = await self._save(form)
            # Give the connection back before the wait
            await self.session.close()
            return answer

    async def _save(self, form: PublicVisitCreate) -> PublicVisitCreated:
        await lock_numbers(self.session, form.contact_number)
        visits = await self.reader.list_recent()
        person, may_enter = await self._identify(form)
        # One open visit per number. This phone is told to wait, like any other: saying more
        # would tell a stranger that this person is in the gym
        is_duplicate = any(visit.is_open and visit.is_of(form.contact_number) for visit in visits)
        visit_code = secrets.token_urlsafe(VISIT_CODE_BYTES)
        mark = VisitMark(
            visit_id=uuid4(),
            contact_number=form.contact_number,
            method=VisitMethod.QR_FORM,
            person=None if is_duplicate else person,
            name=form.name,
            consented_at=utc_now(),
            visit_code_hash=hash_visit_code(visit_code),
        )
        is_let_in = may_enter and not is_duplicate
        action = VisitAction.CHECK_IN if is_let_in else VisitAction.REQUEST
        record_visit(self.session, action, mark, is_duplicate=is_duplicate)
        await self.session.commit()
        saved = await self.reader.find_by_code(hash_visit_code(visit_code))
        if saved is None:
            raise NotFoundError("visit_not_found", "Visit not found.")
        return PublicVisitCreated(**public_fields(saved), visit_code=visit_code)

    async def _identify(self, form: PublicVisitCreate) -> tuple[Person | None, bool]:
        """Return whose number and name these are, and whether they may go straight in.

        No person while the name does not match the number: Staff find out.
        """
        # Every path asks the same questions, whatever the first answer is
        owner = await self.people.users.find_by_contact_number(form.contact_number)
        guest = await self.people.guests.find_by_contact_number(form.contact_number)
        has_membership = await self.admission.has_membership(owner.id if owner else uuid4())
        if owner is not None and Role.MEMBER in owner.roles:
            if not is_same_name(form.name, owner.name):
                return None, False
            member = Person(type=PersonType.MEMBER, id=owner.id, name=form.name)
            return member, has_membership and owner.is_active
        if guest is not None and not is_same_name(form.name, guest.name):
            return None, False
        details = GuestCreate.model_validate(form.model_dump())
        guest_id = guest.id if guest else await self.people.guest_service.create(details)
        return Person(type=PersonType.GUEST, id=guest_id, name=form.name), False
