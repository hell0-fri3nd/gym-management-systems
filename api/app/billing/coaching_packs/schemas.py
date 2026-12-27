from datetime import datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict


class CoachingPackUpdate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    coach_user_id: UUID


class CoachingPackRead(BaseModel):
    id: UUID
    member_user_id: UUID
    coach_user_id: UUID
    coach_name: str | None
    package_name: str
    session_count: int
    is_cancelled: bool
    created_at: datetime
