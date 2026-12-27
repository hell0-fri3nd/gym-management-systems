from dataclasses import dataclass
from enum import StrEnum


class AssistantTopic(StrEnum):
    """Everything the assistant may answer. Anything else goes to staff."""

    OPENING_HOURS = "opening_hours"
    PRICES = "prices"
    HOW_BUSY = "how_busy"
    COACHING_TIMES = "coaching_times"
    SIGN_UP = "sign_up"


@dataclass(frozen=True, slots=True, kw_only=True)
class AssistantReply:
    text: str
    is_handed_to_staff: bool
