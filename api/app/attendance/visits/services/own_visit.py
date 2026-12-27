from collections.abc import AsyncIterator
from typing import Annotated
from uuid import UUID, uuid4

from fastapi import Depends

from app.attendance.visit_events import (
    Visit,
    VisitAction,
    VisitFeedDep,
    VisitMark,
    VisitMethod,
    VisitReader,
    lock_contacts,
    record_visit,
    stream_changes,
)
from app.core.database import SessionDep
from app.core.exceptions import ConflictError
from app.core.security import CurrentUser, Role, require_role

from ..schemas import VisitRead
from ._mapping import for_member
from ._shared import continue_or_replace, find_open_visit, visit_not_found
from .admission import Admission
from .people import as_person


class OwnVisitService:
    """A member's own open visit in the app. Staff approve the check-in; the member checks out."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        admission: Annotated[Admission, Depends()],
        feed: VisitFeedDep,
    ) -> None:
        self.session = session
        self.user = user
        self.admission = admission
        self.feed = feed
        self.reader = VisitReader(session)

    async def read(self) -> VisitRead:
        """Return the open visit. Raises `NotFoundError` when there is none."""
        return for_member(await self._get_open())

    async def watch(self) -> AsyncIterator[bytes]:
        """Return the stream of this visit's changes. Raises as `read` does, and when full."""
        self.feed.refuse_when_full()
        visit = await self._get_open()
        # Give the connection back: the stream stays open for minutes
        await self.session.close()
        return stream_changes(self.feed, visit.id)

    async def request(self) -> VisitRead:
        """Ask Staff to let the member in. Asking again returns the same visit.

        Raises `ConflictError` `membership_ended` or `visit_already_open` when they must go to
        the desk.
        """
        require_role(self.user, Role.MEMBER)
        member = await self.admission.people.get_member(self.user.id)
        await lock_contacts(self.session, member.email, member.contact_number)
        visit = find_open_visit(await self.reader.list_recent(), member.email, member.id)
        if visit is not None and visit.is_present:
            # Someone else's visit under this email is for Staff to settle
            if visit.person is None or visit.person.id != member.id:
                raise ConflictError("visit_already_open", "Please go to the front desk.")
            return for_member(visit)
        if not await self.admission.has_membership(member.id):
            raise ConflictError(
                "membership_ended", "Your membership has ended. Please go to the front desk."
            )
        person = as_person(member)
        if waiting := continue_or_replace(self.session, visit, person):
            return for_member(waiting)
        mark = VisitMark(
            visit_id=uuid4(),
            email=member.email,
            contact_number=member.contact_number,
            method=VisitMethod.APP,
            person=person,
        )
        record_visit(self.session, VisitAction.REQUEST, mark)
        return await self._finish(mark.visit_id)

    async def cancel(self) -> VisitRead:
        """Take back a request Staff did not approve yet, so it never counts.

        Raises `NotFoundError` as `read` does, and `ConflictError` when already checked in.
        """
        visit = await self._lock_open()
        if visit.is_present:
            raise ConflictError("visit_not_waiting", "You are already checked in.")
        record_visit(self.session, VisitAction.UNDO, VisitMark.of(visit))
        return await self._finish(visit.id)

    async def check_out(self) -> VisitRead:
        """Check the member out.

        Raises `NotFoundError` as `read` does, and `ConflictError` when not checked in yet.
        """
        visit = await self._lock_open()
        if not visit.is_present:
            raise ConflictError("visit_not_checked_in", "You are not checked in yet.")
        record_visit(self.session, VisitAction.CHECK_OUT, VisitMark.of(visit))
        return await self._finish(visit.id)

    async def _lock_open(self) -> Visit:
        found = await self._get_open()
        await lock_contacts(self.session, *found.contacts)
        # Read again: Staff may have settled it while this waited for the lock
        return await self._get_open()

    async def _get_open(self) -> Visit:
        require_role(self.user, Role.MEMBER)
        visit = find_open_visit(await self.reader.list_recent(), None, self.user.id)
        if visit is None:
            raise visit_not_found()
        return visit

    async def _finish(self, visit_id: UUID) -> VisitRead:
        await self.session.commit()
        if (visit := await self.reader.find_recent(visit_id)) is None:
            raise visit_not_found()
        return for_member(visit)
