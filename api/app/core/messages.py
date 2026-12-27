from dataclasses import dataclass
from enum import StrEnum
from functools import cache
from typing import Annotated, Protocol

from fastapi import Depends


class MessageChannel(StrEnum):
    TEXT = "text"
    EMAIL = "email"
    PUSH = "push"


@dataclass(frozen=True, slots=True)
class OutgoingMessage:
    """`recipient` is a contact number, an email address or a push endpoint."""

    channel: MessageChannel
    recipient: str
    title: str
    body: str


@dataclass(frozen=True, slots=True)
class Delivery:
    """The result of one message. `failure_reason` is None when it was sent."""

    failure_reason: str | None = None

    @property
    def is_sent(self) -> bool:
        return self.failure_reason is None


class MessageSender(Protocol):
    async def send(self, message: OutgoingMessage) -> Delivery:
        """Send the message. Reports a failure in the result and never raises for one."""
        ...


class UnconfiguredMessageSender:
    """Stands in until the text, email and push providers are chosen: nothing is sent."""

    async def send(self, message: OutgoingMessage) -> Delivery:
        return Delivery(failure_reason=f"No {message.channel} provider is set up")


@cache
def get_message_sender() -> MessageSender:
    """Return the sender. The one place to change when the providers are chosen."""
    return UnconfiguredMessageSender()


MessageSenderDep = Annotated[MessageSender, Depends(get_message_sender)]
