from datetime import UTC, datetime
from typing import Annotated
from uuid import UUID

from pydantic import AwareDatetime, BaseModel, ConfigDict, Field, StringConstraints

# Bounded, so that turning it into a day in Manila can never overflow
StartTime = Annotated[
    AwareDatetime, Field(ge=datetime(2000, 1, 1, tzinfo=UTC), le=datetime(2100, 1, 1, tzinfo=UTC))
]


class SessionCreate(BaseModel):
    """`coach_user_id` is the coach the person chose: a pack moved to another coach is refused."""

    model_config = ConfigDict(extra="forbid")

    coaching_pack_id: UUID
    coach_user_id: UUID
    starts_at: StartTime
    type: Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=50)]
