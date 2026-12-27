from collections.abc import Collection
from datetime import datetime, timedelta
from uuid import UUID

from sqlalchemy import ColumnElement, select

from app.core.clock import at_manila, manila_today, utc_now
from app.core.database import SessionDep
from app.core.models import AuditEvent

from .states import PersonType, VisitAction
from .timeline import REPEAT_WINDOW, build_visits
from .visit import Visit

# A visit ends the day it starts, so its last event is at most this long after its first
LONGEST_VISIT = timedelta(days=1)


class VisitReader:
    """Reads visits from `audit_events`.

    Every query is bound by the time or by the person, so it uses the index on (`action`,
    `occurred_at`) or on (`target_type`, `target_id`, `occurred_at`). `changes` has no index.
    """

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def list_recent(self, *conditions: ColumnElement[bool]) -> list[Visit]:
        """Return today's visits, and those of the last 2 hours just after midnight."""
        since = min(at_manila(manila_today()), utc_now() - REPEAT_WINDOW)
        visits = await self._read(AuditEvent.occurred_at >= since, *conditions)
        return [visit for visit in visits if not visit.is_duplicate]

    async def find_recent(self, visit_id: UUID) -> Visit | None:
        """Return one of today's visits, or None."""
        same_visit = AuditEvent.changes["visit_id"].astext == str(visit_id)
        return next(iter(await self.list_recent(same_visit)), None)

    async def find_by_code(self, visit_code_hash: str) -> Visit | None:
        """Return today's visit this phone's code opens, a duplicate too, or None."""
        since = AuditEvent.occurred_at >= at_manila(manila_today())
        same_code = AuditEvent.changes["visit_code_hash"].astext == visit_code_hash
        visit_id = AuditEvent.changes["visit_id"].astext
        statement = select(visit_id).where(self._is_visit(), since, same_code).limit(1)
        if (found := await self.session.scalar(statement)) is None:
            return None
        return next(iter(await self._read(since, visit_id == found)), None)

    async def list_between(self, starts_at: datetime, ends_at: datetime) -> list[Visit]:
        """Return the visits checked in from `starts_at` until before `ends_at`, not undone."""
        visits = await self._read(
            AuditEvent.occurred_at >= starts_at - LONGEST_VISIT,
            AuditEvent.occurred_at < ends_at + LONGEST_VISIT,
        )
        return [
            visit
            for visit in visits
            if visit.is_counted
            and visit.checked_in_at
            and starts_at <= visit.checked_in_at < ends_at
        ]

    async def list_for_people(self, person_ids: Collection[UUID]) -> list[Visit]:
        """Return every counted visit of these members and guests."""
        if not person_ids:
            return []
        visits = await self._read(
            AuditEvent.target_type.in_([kind.value for kind in PersonType]),
            AuditEvent.target_id.in_(person_ids),
        )
        return [visit for visit in visits if visit.is_counted]

    async def list_unsettled(self, since: datetime) -> list[Visit]:
        """Return the visits begun since then that no event ended, duplicates too."""
        visits = await self._read(AuditEvent.occurred_at >= since)
        return [visit for visit in visits if not visit.is_settled]

    async def _read(self, *conditions: ColumnElement[bool]) -> list[Visit]:
        statement = select(AuditEvent).where(self._is_visit(), *conditions)
        events = await self.session.scalars(statement)
        return build_visits(events, at_manila(manila_today()))

    @staticmethod
    def _is_visit() -> ColumnElement[bool]:
        return AuditEvent.action.in_([action.value for action in VisitAction])
