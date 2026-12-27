from datetime import datetime

from sqlalchemy.ext.asyncio import AsyncSession

from app.attendance.visit_events import VisitAction, VisitMark
from app.core.audit import AuditEntry

from .journal import Actor, record_at
from .timeframe import Timeframe


class VisitJournal:
    """Writes the steps of a visit. Visits have no table: they are read from these events."""

    def __init__(self, session: AsyncSession, timeframe: Timeframe) -> None:
        self.session = session
        self.timeframe = timeframe

    def add(self, action: VisitAction, mark: VisitMark, moment: datetime, actor: Actor) -> None:
        """Add one step, unless it is still to come today."""
        if not self.timeframe.has_happened(moment):
            return
        person = mark.person
        entry = AuditEntry(
            action=action.value,
            target_type=person.type.value if person else None,
            target_id=person.id if person else None,
            target_label=person.name if person else None,
            changes=mark.to_changes(),
        )
        record_at(self.session, moment, actor, entry)
