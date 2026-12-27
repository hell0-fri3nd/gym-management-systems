from datetime import UTC, datetime
from typing import Annotated, Any, Literal

from pydantic import BaseModel, ConfigDict, Field, SecretStr


class WebhookVerification(BaseModel):
    """Facebook's query string when the webhook is set up."""

    model_config = ConfigDict(extra="ignore")

    mode: Annotated[str, Field(alias="hub.mode", max_length=32)]
    verify_token: Annotated[SecretStr, Field(alias="hub.verify_token", max_length=512)]
    # Sent back as it came, so only characters that mean nothing in a page
    challenge: Annotated[str, Field(alias="hub.challenge", pattern=r"^[A-Za-z0-9_-]{1,200}$")]


# Untrusted input. Only what is used is declared: message text is never read into a field


class Participant(BaseModel):
    id: Annotated[str, Field(min_length=1, max_length=64)]


class IncomingMessage(BaseModel):
    is_echo: bool = False


class MessagingEvent(BaseModel):
    sender: Participant | None = None
    recipient: Participant | None = None
    timestamp: Annotated[int, Field(gt=0, lt=10**13, description="In milliseconds")] | None = None
    message: IncomingMessage | None = None
    postback: dict[str, Any] | None = None

    @property
    def sent_at(self) -> datetime | None:
        return datetime.fromtimestamp(self.timestamp / 1000, UTC) if self.timestamp else None


class PageEntry(BaseModel):
    id: Annotated[str, Field(max_length=64)]
    messaging: list[MessagingEvent] = []


class WebhookPayload(BaseModel):
    object: Literal["page"]
    entry: list[PageEntry]


class WebhookReceipt(BaseModel):
    is_received: bool = True
