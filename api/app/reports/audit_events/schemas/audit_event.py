from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, JsonValue


class ActivityActor(BaseModel):
    """Who did it. `name` is None for a job, a public form or a person no longer in the system."""

    type: str
    id: UUID | None
    name: str | None


class ActivityChange(BaseModel):
    """One changed field. The values are None when `is_value_shown` is false."""

    field: str
    is_value_shown: bool
    before: JsonValue = None
    after: JsonValue = None


class AuditEventRead(BaseModel):
    """`person_name` is the member or guest it is about, when the event names one."""

    id: UUID
    occurred_at: datetime
    actor: ActivityActor
    action: str
    outcome: str
    reason: str | None
    target_type: str | None
    target_label: str | None
    person_name: str | None
    changes: list[ActivityChange]
