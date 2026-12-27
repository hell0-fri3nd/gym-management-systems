from datetime import date, datetime
from enum import StrEnum
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field

from app.core.pagination import PageParams


class ConversationStatus(StrEnum):
    BOT = "bot"
    WAITING_FOR_STAFF = "waiting_for_staff"
    STAFF_REPLIED = "staff_replied"


class ConversationListParams(PageParams):
    status: ConversationStatus | None = None
    day: Annotated[
        date | None, Field(description="Only conversations whose last message was on this day")
    ] = None


class ConversationRead(BaseModel):
    """Who asked about what, and who handled it. The messages stay in Facebook."""

    model_config = ConfigDict(from_attributes=True)

    id: UUID
    first_name: str
    topic: str | None
    status: ConversationStatus
    last_message_at: datetime
