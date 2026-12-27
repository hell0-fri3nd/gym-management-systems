from datetime import time, timedelta
from typing import Annotated, Self

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, model_validator

from app.coaching.coaching_sessions import CalendarDay


def _whole_minute(value: time) -> time:
    if value.tzinfo or value.second or value.microsecond:
        raise ValueError("Enter hours and minutes only, in Manila time.")
    return value


def _since_midnight(value: time) -> timedelta:
    return timedelta(hours=value.hour, minutes=value.minute)


ClockTime = Annotated[time, AfterValidator(_whole_minute)]


class AvailableTime(BaseModel):
    """Open every week on `weekday` (1 Monday to 7 Sunday), or once on `available_date`."""

    model_config = ConfigDict(extra="forbid", from_attributes=True)

    weekday: Annotated[int, Field(ge=1, le=7)] | None = None
    available_date: CalendarDay | None = None
    start_time: ClockTime
    end_time: ClockTime
    session_minutes: Annotated[int, Field(ge=15, le=240)]

    @model_validator(mode="after")
    def _check(self) -> Self:
        if (self.weekday is None) == (self.available_date is None):
            raise ValueError("Choose a weekday or a date, not both.")
        if self.end_time <= self.start_time:
            raise ValueError("Choose an end time later than the start time.")
        length = _since_midnight(self.end_time) - _since_midnight(self.start_time)
        if length < timedelta(minutes=self.session_minutes):
            raise ValueError("Leave room for at least one session.")
        return self

    def overlaps(self, other: Self) -> bool:
        """Say whether both are open at the same moment on some day."""
        return (
            self._shares_day(other)
            and self.start_time < other.end_time
            and other.start_time < self.end_time
        )

    def _shares_day(self, other: Self) -> bool:
        if self.available_date and other.available_date:
            return self.available_date == other.available_date
        return self._weekday() == other._weekday()

    def _weekday(self) -> int | None:
        return self.available_date.isoweekday() if self.available_date else self.weekday


class AvailabilityReplace(BaseModel):
    """The whole set: what is not sent is removed."""

    model_config = ConfigDict(extra="forbid")

    availabilities: Annotated[list[AvailableTime], Field(max_length=100)]


class AvailabilityRead(BaseModel):
    availabilities: list[AvailableTime]
