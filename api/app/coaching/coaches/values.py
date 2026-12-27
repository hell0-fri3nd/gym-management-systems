from dataclasses import dataclass
from datetime import datetime
from uuid import UUID


@dataclass(frozen=True, slots=True, kw_only=True)
class OpenSlot:
    """A time a coach offers. Taken ones never say by whom."""

    coach_user_id: UUID
    starts_at: datetime
    ends_at: datetime
    is_taken: bool
