from typing import Annotated
from uuid import UUID, uuid4

from fastapi import Depends

from app.attendance.visit_events import (
    Person,
    VisitAction,
    VisitMark,
    VisitMethod,
    VisitReader,
    lock_contacts,
    record_visit,
)
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.security import CurrentUser, Role, require_role

from ..schemas import VisitCreate, VisitRead
from ._shared import continue_or_replace, find_open_visit, refuse_if_present
from .admission import Admission
from .people import as_person
from .presenter import VisitPresenter


class DeskCheckInService:
    """Check-ins Staff start: a member found by name, or a walk-in."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        admission: Annotated[Admission, Depends()],
        presenter: Annotated[VisitPresenter, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.admission = admission
        self.presenter = presenter
        self.reader = VisitReader(session)

    async def create(self, body: VisitCreate) -> VisitRead:
        """Check in a member or a paid walk-in. A walk-in who has not paid yet waits.

        Raises `NotFoundError`, and `ConflictError` when already in or nothing covers the visit.
        """
        require_role(self.user, Role.STAFF, Role.ADMIN)
        person, email, contact_number = await self._identify(body)
        waiting = find_open_visit(await self.reader.list_recent(), email, person.id)
        refuse_if_present(waiting)
        waiting = continue_or_replace(self.session, waiting, person)
        mark = (
            VisitMark.of(waiting, person=person)
            if waiting
            else VisitMark(
                visit_id=uuid4(),
                email=email,
                contact_number=contact_number,
                method=VisitMethod.STAFF,
                person=person,
                consented_at=utc_now() if body.guest else None,
            )
        )
        await self._record(mark, body.payment_id, is_new=waiting is None)
        await self.session.commit()
        recent = await self.reader.list_recent()
        saved = [visit for visit in recent if visit.id == mark.visit_id]
        return (await self.presenter.for_staff(saved, recent))[0]

    async def _record(self, mark: VisitMark, payment_id: UUID | None, *, is_new: bool) -> None:
        if mark.person is None:
            raise ValueError("Staff always say who checks in")
        if mark.person.is_member or payment_id:
            used = await self.admission.admit(mark.person, payment_id)
            record_visit(self.session, VisitAction.CHECK_IN, mark.paid_with(used))
        elif is_new:
            record_visit(self.session, VisitAction.REQUEST, mark)

    async def _identify(self, body: VisitCreate) -> tuple[Person, str | None, str | None]:
        """Return the person, their email and their number, with both locked."""
        people = self.admission.people
        if guest := body.guest:
            await lock_contacts(self.session, guest.email, guest.contact_number)
            return await people.save_guest(guest), guest.email, guest.contact_number
        if body.member_user_id is None:
            raise ValueError("VisitCreate holds a member or a guest")
        member = await people.get_member(body.member_user_id)
        await lock_contacts(self.session, member.email, member.contact_number)
        return as_person(member), member.email, member.contact_number
