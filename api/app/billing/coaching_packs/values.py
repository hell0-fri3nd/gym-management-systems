from dataclasses import dataclass
from datetime import datetime
from uuid import UUID


@dataclass(frozen=True, slots=True, kw_only=True)
class CoachingPackSummary:
    """A pack is cancelled when its payment is."""

    id: UUID
    member_user_id: UUID
    coach_user_id: UUID
    package_name: str
    session_count: int
    is_cancelled: bool
    created_at: datetime


@dataclass(frozen=True, slots=True, kw_only=True)
class NewCoachingPack:
    member_user_id: UUID
    coach_user_id: UUID
    package_id: UUID
    payment_id: UUID
    session_count: int
