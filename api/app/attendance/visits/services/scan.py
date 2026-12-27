from typing import Annotated
from uuid import UUID, uuid4

from fastapi import Depends

from app.attendance.visit_events import (
    Visit,
    VisitAction,
    VisitMark,
    VisitMethod,
    VisitReader,
    lock_numbers,
    record_visit,
)
from app.core.database import SessionDep
from app.core.exceptions import ConflictError
from app.core.security import CurrentUser, Role, require_role
from app.identity.users import UserSummary

from ..schemas import VisitRead
from ._mapping import for_member
from ._shared import continue_or_replace, find_open_visit, visit_not_found
from .admission import Admission
from .people import as_person


class VisitScanService:
    """A member checks in or out in the app."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        admission: Annotated[Admission, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.admission = admission
        self.reader = VisitReader(session)

    async def scan(self) -> VisitRead:
        """Check the member out when they are in the gym, or else in.

        Raises `ConflictError` `membership_ended` when they must go to the desk.
        """
        require_role(self.user, Role.MEMBER)
        member = await self.admission.people.get_member(self.user.id)
        await lock_numbers(self.session, member.contact_number)
        recent = await self.reader.list_recent()
        visit = find_open_visit(recent, member.contact_number, member.id)
        if visit is None or not visit.is_present:
            return await self._check_in(member, visit)
        # Someone else's visit under this number is for Staff to settle
        if visit.person is None or visit.person.id != member.id:
            raise ConflictError("visit_already_open", "Please go to the front desk.")
        record_visit(self.session, VisitAction.CHECK_OUT, VisitMark.of(visit))
        return await self._finish(visit.id)

    async def _check_in(self, member: UserSummary, waiting: Visit | None) -> VisitRead:
        if not await self.admission.has_membership(member.id):
            raise ConflictError(
                "membership_ended", "Your membership has ended. Please go to the front desk."
            )
        person = as_person(member)
        waiting = continue_or_replace(self.session, waiting, person)
        mark = (
            VisitMark.of(waiting)
            if waiting
            else VisitMark(
                visit_id=uuid4(),
                contact_number=member.contact_number,
                method=VisitMethod.APP,
                person=person,
            )
        )
        record_visit(self.session, VisitAction.CHECK_IN, mark)
        return await self._finish(mark.visit_id)

    async def _finish(self, visit_id: UUID) -> VisitRead:
        await self.session.commit()
        if (visit := await self.reader.find_recent(visit_id)) is None:
            raise visit_not_found()
        return for_member(visit)
