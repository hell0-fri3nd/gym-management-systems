from datetime import date
from typing import Annotated, Literal
from uuid import UUID

from pydantic import Field

from app.core.audit import Outcome
from app.core.pagination import PageParams

Action = Annotated[str, Field(max_length=48, pattern=r"^[a-z_]+(\.[a-z_]+)+$")]
Day = Annotated[date, Field(ge=date(2000, 1, 1), le=date(2100, 12, 31))]


class AuditEventFilters(PageParams):
    """`action` may be repeated. Both days are included, in Asia/Manila."""

    sort: Literal["occurred_at", "-occurred_at"] = "-occurred_at"
    action: Annotated[list[Action], Field(max_length=30)] = []
    actor_id: UUID | None = None
    outcome: Outcome | None = None
    from_day: Day | None = None
    to_day: Day | None = None
