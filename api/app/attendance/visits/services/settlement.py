from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.attendance.visit_events import (
    Visit,
    VisitAction,
    VisitMark,
    VisitReader,
    lock_numbers,
    record_visit,
)
from app.core.database import SessionDep
from app.core.exceptions import ConflictError
from app.core.security import CurrentUser, Role, require_role

from ..schemas import VisitRead
from ._shared import visit_not_found
from .presenter import VisitPresenter


class VisitSettlementService:
    """Check-outs and undos by Staff."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        presenter: Annotated[VisitPresenter, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.presenter = presenter
        self.reader = VisitReader(session)

    async def check_out(self, visit_id: UUID) -> VisitRead:
        """Check someone out. Raises `NotFoundError`, or `ConflictError` when not checked in."""
        visit = await self._lock(visit_id)
        if not visit.is_present:
            raise ConflictError("visit_not_checked_in", "This person is not checked in.")
        return await self._end(visit, VisitAction.CHECK_OUT)

    async def undo(self, visit_id: UUID) -> VisitRead:
        """Take back an open visit, so it never counts and its day pass can be used again.

        Raises `NotFoundError`, or `ConflictError` when the visit already ended.
        """
        visit = await self._lock(visit_id)
        if not visit.is_open:
            raise ConflictError("visit_already_ended", "This visit already ended.")
        return await self._end(visit, VisitAction.UNDO)

    async def _lock(self, visit_id: UUID) -> Visit:
        require_role(self.user, Role.STAFF, Role.ADMIN)
        if (visit := await self.reader.find_recent(visit_id)) is None:
            raise visit_not_found()
        await lock_numbers(self.session, visit.contact_number)
        # Read again: someone else may have settled it while this waited for the lock
        return await self.reader.find_recent(visit_id) or visit

    async def _end(self, visit: Visit, action: VisitAction) -> VisitRead:
        record_visit(self.session, action, VisitMark.of(visit))
        await self.session.commit()
        ended = await self.reader.find_recent(visit.id) or visit
        return (await self.presenter.for_staff([ended]))[0]
