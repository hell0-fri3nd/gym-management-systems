import re
from datetime import time
from typing import Annotated

from pydantic import AfterValidator, BaseModel, ConfigDict, Field

from app.notifications.notifications import is_reminder_time

from .placeholders import PLACEHOLDERS


def _check_send_time(send_time: time) -> time:
    if send_time.tzinfo is not None:
        raise ValueError("Give the time at the gym, without a time zone")
    if not is_reminder_time(send_time):
        raise ValueError("Choose a time from 8:00 AM to 8:00 PM")
    return send_time


def _check_message(message: str) -> str:
    if not message.strip():
        raise ValueError("Write a message")
    if unknown := set(re.findall(r"\[[^\]]*\]", message)) - PLACEHOLDERS:
        raise ValueError(f"Cannot fill in: {', '.join(sorted(unknown))}")
    return message.strip()


class ReminderSettingValues(BaseModel):
    """How renewal reminders are sent. `send_time` is the time at the gym."""

    model_config = ConfigDict(from_attributes=True)

    is_enabled: bool
    is_7_days_before_enabled: bool
    is_3_days_before_enabled: bool
    is_end_day_enabled: bool
    is_3_days_after_enabled: bool
    is_app_enabled: bool
    is_text_enabled: bool
    is_email_enabled: bool
    send_time: time
    message: str


class ReminderSettingUpdate(ReminderSettingValues):
    model_config = ConfigDict(extra="forbid")

    send_time: Annotated[time, AfterValidator(_check_send_time)]
    message: Annotated[str, Field(min_length=1, max_length=640), AfterValidator(_check_message)]


class ChannelCountRead(BaseModel):
    channel: str
    sent: int
    failed: int


class FailureReasonRead(BaseModel):
    reason: str
    count: int


class ReminderSettingRead(ReminderSettingValues):
    """The settings, and what happened to this month's renewal reminders."""

    channels_this_month: list[ChannelCountRead]
    failure_reasons_this_month: list[FailureReasonRead]


class ReminderTestRead(BaseModel):
    """The sample that was sent. `failure_reason` says why it could not be."""

    message: str
    is_sent: bool
    failure_reason: str | None
