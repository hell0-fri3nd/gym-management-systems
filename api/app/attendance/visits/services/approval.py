from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.attendance.visit_events import (
    Person,
    Visit,
    VisitAction,
    VisitMark,
    VisitReader,
    VisitState,
    lock_contacts,
    record_visit,
)
from app.core.database import SessionDep
from app.core.exceptions import ConflictError
from app.core.security import CurrentUser, Role, require_role

from ..schemas import VisitCheckIn, VisitRead
from ._shared import find_open_visit, refuse_if_present, visit_not_found
from .admission import Admission
from .presenter import VisitPresenter


class VisitApprovalService:
    """Check-ins from the Waiting list."""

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

    async def check_in(self, visit_id: UUID, body: VisitCheckIn) -> VisitRead:
        """Let in someone who waits, as the member named when Staff name one.

        Raises `NotFoundError`, `InvalidValueError` for a wrong day pass, and `ConflictError`
        when the visit is not waiting, the person is already in, or nothing covers the visit.
        """
        require_role(self.user, Role.STAFF, Role.ADMIN)
        people = self.admission.people
        contacts = [*(await self._get(visit_id)).contacts]
        member = await people.get_member(body.member_user_id) if body.member_user_id else None
        if member:
            contacts += [member.email, member.contact_number]
        await lock_contacts(self.session, *contacts)
        # Read again: someone else may have settled it while this waited for the lock
        visit = await self._get(visit_id)
        if visit.state is not VisitState.WAITING:
            raise ConflictError("visit_not_waiting", "This visit is not waiting to check in.")
        person = await people.confirm(visit, member)
        await self._refuse_second_visit(visit, person)
        used = await self.admission.admit(person, body.payment_id)
        mark = VisitMark.of(visit, person=person).paid_with(used)
        record_visit(self.session, VisitAction.CHECK_IN, mark)
        await self.session.commit()
        saved = await self._get(visit_id)
        return (await self.presenter.for_staff([saved], await self.reader.list_recent()))[0]

    async def _refuse_second_visit(self, visit: Visit, person: Person) -> None:
        others = [other for other in await self.reader.list_recent() if other.id != visit.id]
        refuse_if_present(find_open_visit(others, visit.email, person.id))

    async def _get(self, visit_id: UUID) -> Visit:
        if (visit := await self.reader.find_recent(visit_id)) is None:
            raise visit_not_found()
        return visit
