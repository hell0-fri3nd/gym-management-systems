from collections.abc import AsyncIterator

from app.attendance.visit_events import (
    Visit,
    VisitAction,
    VisitFeedDep,
    VisitMark,
    VisitReader,
    VisitState,
    lock_contacts,
    record_visit,
    stream_changes,
)
from app.core.database import SessionDep
from app.core.exceptions import ConflictError, NotFoundError

from ..schemas import PublicVisitRead
from ._shared import hash_visit_code, public_fields


class CurrentVisitService:
    """This phone's visit, found by its code alone. The code opens nothing once it ended."""

    def __init__(self, session: SessionDep, feed: VisitFeedDep) -> None:
        self.session = session
        self.feed = feed
        self.reader = VisitReader(session)

    async def read(self, visit_code: str) -> PublicVisitRead:
        """Return the open visit. Raises `NotFoundError`: `visit_ended`, or `visit_not_found`."""
        return PublicVisitRead(**public_fields(await self._get_open(visit_code)))

    async def watch(self, visit_code: str) -> AsyncIterator[bytes]:
        """Return the stream of this visit's changes. Raises as `read` does, and when full."""
        self.feed.refuse_when_full()
        visit = await self._get_open(visit_code)
        # Give the connection back: the stream stays open for minutes
        await self.session.close()
        return stream_changes(self.feed, visit.id)

    async def check_out(self, visit_code: str) -> PublicVisitRead:
        """Check a member out. A guest asks to leave, and waits for Staff.

        Raises `NotFoundError` as `read` does, and `ConflictError` when not checked in yet.
        """
        found = await self._get_open(visit_code)
        await lock_contacts(self.session, *found.contacts)
        # Read again: Staff may have settled it while this waited for the lock
        visit = await self._get_open(visit_code)
        if visit.state is VisitState.WAITING:
            raise ConflictError("visit_not_checked_in", "You are not checked in yet.")
        is_member = visit.person is not None and visit.person.is_member
        if not is_member and visit.state is VisitState.WAITING_TO_LEAVE:
            return PublicVisitRead(**public_fields(visit))
        action = VisitAction.CHECK_OUT if is_member else VisitAction.LEAVE_REQUEST
        record_visit(self.session, action, VisitMark.of(visit))
        await self.session.commit()
        saved = await self.reader.find_by_code(hash_visit_code(visit_code)) or visit
        return PublicVisitRead(**public_fields(saved))

    async def _get_open(self, visit_code: str) -> Visit:
        visit = await self.reader.find_by_code(hash_visit_code(visit_code))
        if visit is None:
            raise NotFoundError("visit_not_found", "Visit not found.")
        if not visit.is_open:
            raise NotFoundError("visit_ended", "This visit has ended.")
        return visit
