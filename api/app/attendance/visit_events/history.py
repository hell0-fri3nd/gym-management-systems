from collections.abc import Collection
from dataclasses import dataclass
from datetime import datetime
from uuid import UUID

from sqlalchemy import ColumnElement, func, select
from sqlalchemy.orm import aliased

from app.core.clock import at_manila, manila_today
from app.core.database import SessionDep
from app.core.models import AuditEvent

from .reader import LONGEST_VISIT
from .states import PersonType, VisitAction
from .timeline import build_visits
from .visit import Visit

VISIT_ID = AuditEvent.changes["visit_id"].astext


@dataclass(frozen=True, slots=True, kw_only=True)
class CheckInFilter:
    """Whose check-ins, and from when until before when. None: no limit."""

    person_ids: Collection[UUID] | None = None
    starts_at: datetime | None = None
    ends_at: datetime | None = None
    is_oldest_first: bool = False


class VisitHistory:
    """Pages through past visits in the database, one check-in for each."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def read_page(
        self, check_ins: CheckInFilter, *, offset: int, limit: int
    ) -> tuple[list[Visit], int]:
        """Return one page of counted visits, and how many there are in all."""
        conditions = self._conditions(check_ins)
        total = await self.session.scalar(select(func.count(AuditEvent.id)).where(*conditions)) or 0
        occurred_at = AuditEvent.occurred_at
        statement = (
            select(AuditEvent)
            .where(*conditions)
            .order_by(
                occurred_at if check_ins.is_oldest_first else occurred_at.desc(), AuditEvent.id
            )
            .offset(offset)
            .limit(limit)
        )
        page = list(await self.session.scalars(statement))
        visits = build_visits(await self._add_other_events(page), at_manila(manila_today()))
        by_id = {str(visit.id): visit for visit in visits}
        return [by_id[(event.changes or {})["visit_id"]] for event in page], total

    async def _add_other_events(self, page: list[AuditEvent]) -> list[AuditEvent]:
        """Return the page's check-ins with the rest of each visit, found by the person."""
        if not page:
            return []
        times = [event.occurred_at for event in page]
        statement = select(AuditEvent).where(
            AuditEvent.action.in_([action.value for action in VisitAction]),
            AuditEvent.target_type.in_([kind.value for kind in PersonType]),
            AuditEvent.target_id.in_({event.target_id for event in page}),
            AuditEvent.occurred_at.between(min(times) - LONGEST_VISIT, max(times) + LONGEST_VISIT),
            VISIT_ID.in_([(event.changes or {})["visit_id"] for event in page]),
        )
        return list(await self.session.scalars(statement))

    @staticmethod
    def _conditions(check_ins: CheckInFilter) -> list[ColumnElement[bool]]:
        undo = aliased(AuditEvent)
        undone = select(undo.changes["visit_id"].astext).where(
            undo.action == VisitAction.UNDO.value
        )
        conditions = [AuditEvent.action == VisitAction.CHECK_IN.value, VISIT_ID.not_in(undone)]
        if check_ins.person_ids is not None:
            conditions += [
                AuditEvent.target_type.in_([kind.value for kind in PersonType]),
                AuditEvent.target_id.in_(check_ins.person_ids),
            ]
        if check_ins.starts_at:
            conditions.append(AuditEvent.occurred_at >= check_ins.starts_at)
        if check_ins.ends_at:
            conditions.append(AuditEvent.occurred_at < check_ins.ends_at)
        return conditions
