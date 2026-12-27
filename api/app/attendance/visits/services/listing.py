from datetime import timedelta
from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.attendance.guests import GuestDirectoryDep
from app.attendance.visit_events import CheckInFilter, Visit, VisitHistory, VisitReader, VisitState
from app.core.clock import at_manila, manila_today
from app.core.database import SessionDep
from app.core.exceptions import InvalidValueError, PermissionDeniedError
from app.core.pagination import Page
from app.core.security import CurrentUser, Role, has_role, require_role

from ..schemas import VisitListParams, VisitRead, VisitView
from ._mapping import for_member
from .presenter import VisitPresenter

WAITING_STATES = {VisitState.WAITING, VisitState.WAITING_TO_LEAVE}


class VisitListService:
    """The Waiting list, Done today and past visits. A member sees only their own past visits."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        guests: GuestDirectoryDep,
        presenter: Annotated[VisitPresenter, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.guests = guests
        self.presenter = presenter

    async def read_page(self, params: VisitListParams) -> Page[VisitRead]:
        """Return one page of a view. Raises `PermissionDeniedError` for another person's visits."""
        require_role(self.user, Role.STAFF, Role.ADMIN, Role.MEMBER)
        if not has_role(self.user, Role.STAFF, Role.ADMIN):
            return await self._read_own(params)
        if params.view is VisitView.HISTORY:
            visits, total = await self._read_history(params, params.person_id)
            return _to_page(await self.presenter.for_staff(visits), params, total)
        recent = await VisitReader(self.session).list_recent()
        chosen = _choose(recent, params.view)
        shown = chosen[params.offset : params.offset + params.size]
        return _to_page(await self.presenter.for_staff(shown, recent), params, len(chosen))

    async def _read_own(self, params: VisitListParams) -> Page[VisitRead]:
        if params.view is not VisitView.HISTORY or params.person_id not in (None, self.user.id):
            raise PermissionDeniedError("visits of other people")
        visits, total = await self._read_history(params, self.user.id)
        return _to_page([for_member(visit) for visit in visits], params, total)

    async def _read_history(
        self, params: VisitListParams, person_id: UUID | None
    ) -> tuple[list[Visit], int]:
        if params.sort not in (None, "checked_in_at", "-checked_in_at"):
            raise InvalidValueError("invalid_sort", "Sort by checked_in_at.", "sort")
        person_ids = None
        if person_id:
            guests = await self.guests.list_for_members([person_id])
            person_ids = {person_id, *(guest.id for guest in guests)}
        end = params.date_to + timedelta(days=1) if params.date_to else None
        check_ins = CheckInFilter(
            person_ids=person_ids,
            starts_at=at_manila(params.date_from) if params.date_from else None,
            ends_at=at_manila(end) if end else None,
            is_oldest_first=params.sort == "checked_in_at",
        )
        history = VisitHistory(self.session)
        return await history.read_page(check_ins, offset=params.offset, limit=params.size)


def _choose(recent: list[Visit], view: VisitView) -> list[Visit]:
    """Return the Waiting list, longest wait first, or today's check-ins, newest first."""
    if view is VisitView.WAITING:
        return [visit for visit in recent if visit.state in WAITING_STATES]
    today = at_manila(manila_today())
    done = [
        (visit.checked_in_at, visit)
        for visit in recent
        if visit.is_counted and visit.checked_in_at and visit.checked_in_at >= today
    ]
    return [visit for _, visit in sorted(done, key=lambda pair: pair[0], reverse=True)]


def _to_page(items: list[VisitRead], params: VisitListParams, total: int) -> Page[VisitRead]:
    return Page[VisitRead](items=items, page=params.page, size=params.size, total=total)
