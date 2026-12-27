from dataclasses import dataclass
from enum import StrEnum
from uuid import UUID


class NotificationChannel(StrEnum):
    APP = "app"
    PUSH = "push"
    TEXT = "text"
    EMAIL = "email"


@dataclass(frozen=True, slots=True, kw_only=True)
class Notice:
    """What to tell one person, and by which channels: `app`, `push`, `text`, `email`.

    `reminder_offset_days` is set only for an automatic renewal reminder, with its membership.
    """

    user_id: UUID
    kind: str
    title: str
    body: str
    channels: frozenset[str]
    membership_id: UUID | None = None
    reminder_offset_days: int | None = None
