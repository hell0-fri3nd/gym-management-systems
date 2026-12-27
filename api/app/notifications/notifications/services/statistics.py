from collections import Counter
from collections.abc import Sequence
from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import func, select

from app.core.database import SessionDep

from ..models import Notification


@dataclass(frozen=True, slots=True)
class DeliveryCounts:
    """How many went out and how many failed: by channel, and failures by reason."""

    sent: Counter[str]
    failed: Counter[str]
    failure_reasons: Counter[str]


class DeliveryStatistics:
    """Counts what was sent, computed from the notifications."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def count_since(self, kind: str, since: datetime) -> DeliveryCounts:
        """Count one kind of notification created since a moment."""
        columns = (Notification.channel, Notification.status, Notification.failure_reason)
        statement = (
            select(*columns, func.count())
            .where(Notification.kind == kind, Notification.created_at >= since)
            .group_by(*columns)
        )
        return _add_up((await self.session.execute(statement)).tuples().all())


def _add_up(rows: Sequence[tuple[str, str, str | None, int]]) -> DeliveryCounts:
    counts = DeliveryCounts(Counter(), Counter(), Counter())
    for channel, status, failure_reason, count in rows:
        if status == "sent":
            counts.sent[channel] += count
        elif status == "failed":
            counts.failed[channel] += count
            counts.failure_reasons[failure_reason or ""] += count
    return counts
