from datetime import datetime
from enum import StrEnum
from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, SecretStr

from app.messenger.assistant import AssistantTopic


class AnswerSchedule(StrEnum):
    """When the assistant answers. The only choice defined so far."""

    ALWAYS = "always"


def _check_first_message(message: str) -> str:
    if "auto" not in message.casefold():
        raise ValueError("Say that this is an automatic reply")
    return message.strip()


FirstMessage = Annotated[
    str, Field(min_length=1, max_length=1000), AfterValidator(_check_first_message)
]
# Lowercase only: a Page token always has capitals, so one pasted here by mistake is refused
TokenReference = Annotated[str, Field(max_length=200, pattern=r"^[a-z0-9][a-z0-9/_.:-]{2,}$")]


class MessengerConnectionCreate(BaseModel):
    model_config = ConfigDict(extra="forbid", str_strip_whitespace=True)

    page_id: Annotated[str, Field(max_length=64, pattern=r"^[0-9]+$")]
    page_name: Annotated[str, Field(min_length=1, max_length=200)]
    token_reference: Annotated[
        TokenReference, Field(description="Where the Page token is in the secret store")
    ]


class MessengerConnectionUpdate(BaseModel):
    """Only the fields sent are changed."""

    model_config = ConfigDict(extra="forbid")

    is_enabled: bool | None = None
    can_answer_opening_hours: bool | None = None
    can_answer_prices: bool | None = None
    can_answer_how_busy: bool | None = None
    can_answer_coaching_times: bool | None = None
    can_answer_sign_up: bool | None = None
    is_handover_on_request: bool | None = None
    is_handover_on_doubt: bool | None = None
    is_handover_on_sensitive: bool | None = None
    answer_schedule: AnswerSchedule | None = None
    first_message: FirstMessage | None = None


class MessengerConnectionDelete(BaseModel):
    model_config = ConfigDict(extra="forbid")

    password: Annotated[SecretStr, Field(min_length=1, max_length=1024)]


class MessengerConnectionRead(BaseModel):
    """`is_connected` is false after a disconnect; the settings are kept for the next one."""

    model_config = ConfigDict(from_attributes=True)

    page_id: str
    page_name: str
    is_connected: bool
    is_enabled: bool
    can_answer_opening_hours: bool
    can_answer_prices: bool
    can_answer_how_busy: bool
    can_answer_coaching_times: bool
    can_answer_sign_up: bool
    is_handover_on_request: bool
    is_handover_on_doubt: bool
    is_handover_on_sensitive: bool
    answer_schedule: str
    first_message: str
    last_tested_at: datetime | None


class AssistantTestCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    topic: AssistantTopic


class AssistantTestRead(BaseModel):
    """What the assistant would say. Nothing is sent to Facebook."""

    first_message: str
    reply: str
    is_handed_to_staff: bool
