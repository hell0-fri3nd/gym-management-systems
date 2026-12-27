from datetime import time
from enum import StrEnum
from typing import Annotated

from pydantic import BaseModel, Field


class Busyness(StrEnum):
    QUIET = "quiet"
    MODERATE = "moderate"
    BUSY = "busy"


class HourRead(BaseModel):
    hour: Annotated[int, Field(description="0 to 23, the start of the hour at the gym")]
    level: Annotated[
        int, Field(description="0 to 10 against the busiest hour of the weekday, never a count")
    ]


class PeakHoursRead(BaseModel):
    """How busy one weekday usually is: the average of its last 4 weeks."""

    weekday: Annotated[int, Field(description="1 is Monday, 7 is Sunday")]
    busiest_hour: Annotated[int | None, Field(description="None while there are no visits yet")]
    quietest_hour: int | None
    hours: list[HourRead]


class GymStatusRead(BaseModel):
    is_open: bool
    opening_time: Annotated[time | None, Field(description="Today's. None when closed all day")]
    closing_time: time | None
    busyness: Annotated[Busyness | None, Field(description="None while the gym is closed")]
    peak_hours: list[PeakHoursRead]
    today: Annotated[
        list[HourRead],
        Field(description="Today, the open hours and any other with someone in. Level 0 is nobody"),
    ]
