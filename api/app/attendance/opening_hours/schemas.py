from datetime import date, time
from typing import Annotated, Self

from pydantic import AfterValidator, BaseModel, ConfigDict, Field, model_validator


def _without_offset(value: time) -> time:
    if value.tzinfo is not None:
        raise ValueError("Send the time at the gym, without an offset")
    return value


GymTime = Annotated[time, AfterValidator(_without_offset)]


class _Hours(BaseModel):
    model_config = ConfigDict(extra="forbid", from_attributes=True)

    opening_time: GymTime | None = None
    closing_time: GymTime | None = None


class _HoursWrite(_Hours):
    """Both times empty: closed that day."""

    @model_validator(mode="after")
    def _check_times(self) -> Self:
        if (self.opening_time is None) != (self.closing_time is None):
            raise ValueError("Give both times, or neither when the gym is closed")
        if self.opening_time and self.closing_time and self.closing_time <= self.opening_time:
            raise ValueError("The closing time must be after the opening time")
        return self


class WeekdayHoursRead(_Hours):
    weekday: int


class HolidayRead(_Hours):
    holiday_date: date


class OpeningHoursRead(BaseModel):
    """A weekday missing from `week` was never set up."""

    week: list[WeekdayHoursRead]
    holidays: list[HolidayRead]


class WeekdayHoursWrite(_HoursWrite):
    weekday: Annotated[int, Field(ge=1, le=7, description="1 is Monday, 7 is Sunday")]


class HolidayWrite(_HoursWrite):
    holiday_date: date


class OpeningHoursReplace(BaseModel):
    """The whole week and every holiday: what is left out is deleted."""

    model_config = ConfigDict(extra="forbid")

    week: Annotated[list[WeekdayHoursWrite], Field(min_length=7, max_length=7)]
    holidays: Annotated[list[HolidayWrite], Field(max_length=366)] = []

    @model_validator(mode="after")
    def _check_days(self) -> Self:
        if len({day.weekday for day in self.week}) != len(self.week):
            raise ValueError("Give each weekday once")
        if len({day.holiday_date for day in self.holidays}) != len(self.holidays):
            raise ValueError("Give each holiday once")
        return self
