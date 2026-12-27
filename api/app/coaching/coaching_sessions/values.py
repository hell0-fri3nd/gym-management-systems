from dataclasses import dataclass
from datetime import datetime
from enum import StrEnum
from uuid import UUID


class SessionStatus(StrEnum):
    SCHEDULED = "scheduled"
    DONE = "done"
    MISSED = "missed"
    CANCELLED = "cancelled"


@dataclass(frozen=True, slots=True, kw_only=True)
class BookedTime:
    """A time a coach is busy. Says nothing about the member."""

    starts_at: datetime
    ends_at: datetime


@dataclass(frozen=True, slots=True, kw_only=True)
class NewSession:
    """A session whose booking rules were already checked."""

    coaching_pack_id: UUID
    coach_user_id: UUID
    starts_at: datetime
    ends_at: datetime
    type: str


@dataclass(frozen=True, slots=True, kw_only=True)
class SessionSummary:
    """What other resources and domains may know about a session."""

    id: UUID
    coaching_pack_id: UUID
    member_user_id: UUID
    coach_user_id: UUID
    starts_at: datetime
    ends_at: datetime
    type: str
    status: str
