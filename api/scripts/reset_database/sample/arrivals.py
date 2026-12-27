from collections.abc import Iterator
from dataclasses import dataclass
from datetime import date, time, timedelta

FIRST_HOUR = 6

# How many guests arrive in each hour, 6 AM to 9 PM, by weekday from Monday. Uneven on purpose,
# with one busiest hour a day, so the peak hours chart has a shape to show
ARRIVALS = (
    (1, 4, 2, 3, 1, 2, 4, 2, 1, 2, 1, 3, 5, 8, 4, 1),
    (2, 5, 3, 1, 2, 1, 3, 4, 1, 2, 1, 4, 8, 5, 3, 1),
    (1, 3, 5, 2, 1, 3, 4, 1, 2, 1, 3, 2, 6, 8, 3, 2),
    (2, 6, 3, 2, 1, 2, 5, 3, 1, 1, 2, 4, 3, 8, 4, 1),
    (1, 4, 2, 1, 3, 1, 3, 2, 1, 3, 2, 5, 8, 6, 2, 1),
    (1, 3, 5, 8, 4, 6, 3, 2, 3, 1, 3, 2, 4, 1, 2, 0),
    (1, 2, 4, 8, 5, 3, 4, 1, 2, 1, 3, 2, 4, 2, 1, 1),
)


@dataclass(frozen=True, slots=True)
class Arrival:
    clock_time: time
    stay: timedelta


def list_arrivals(day: date) -> Iterator[Arrival]:
    """Yield the day's guests, earliest first.

    Each leaves within the hour, so the chart shows the numbers above as they are.
    """
    for hour, count in enumerate(ARRIVALS[day.weekday()], start=FIRST_HOUR):
        for place in range(count):
            stay = timedelta(minutes=30 + (hour + place) % 7)
            yield Arrival(clock_time=time(hour, 1 + 2 * place), stay=stay)
