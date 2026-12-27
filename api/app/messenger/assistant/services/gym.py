from datetime import timedelta
from typing import Annotated

from fastapi import Depends

from app.attendance.gym_status import Busyness, GymStatusService
from app.attendance.opening_hours import DayHours, OpeningHoursDirectory
from app.billing.packages import PackageDirectory, PackageKind, PackageSummary
from app.core.clock import manila_today

from ._shared import format_short_day, format_time

# Words, never a head count
BUSYNESS_WORDS = {
    Busyness.QUIET: "quiet",
    Busyness.MODERATE: "getting busy",
    Busyness.BUSY: "busy",
}


class GymAnswers:
    """Opening hours, prices and how busy it is. Each is None when there is nothing to say."""

    def __init__(
        self,
        packages: Annotated[PackageDirectory, Depends()],
        opening_hours: Annotated[OpeningHoursDirectory, Depends()],
        gym_status: Annotated[GymStatusService, Depends()],
    ) -> None:
        self.packages = packages
        self.opening_hours = opening_hours
        self.gym_status = gym_status

    async def describe_opening_hours(self) -> str | None:
        """Return the next 7 days' hours, holidays included."""
        days = [manila_today() + timedelta(days=offset) for offset in range(7)]
        lines = [
            f"{format_short_day(day)}: {_format_hours(hours)}"
            for day in days
            if (hours := await self.opening_hours.for_day(day)) is not None
        ]
        return "\n".join(["Our opening hours:", *lines]) if lines else None

    async def describe_prices(self) -> str | None:
        """Return the packages on sale."""
        lines = [_format_package(package) for package in await self.packages.list_on_sale()]
        return "\n".join(["Our packages:", *lines]) if lines else None

    async def describe_how_busy(self) -> str | None:
        """Return how busy the gym is now, in words."""
        status = await self.gym_status.read()
        if not status.is_open:
            return "The gym is closed right now."
        if status.busyness is None:
            return None
        return f"The gym is {BUSYNESS_WORDS[status.busyness]} right now."


def _format_hours(hours: DayHours) -> str:
    if hours.opening_time is None or hours.closing_time is None:
        return "Closed"
    return f"{format_time(hours.opening_time)} to {format_time(hours.closing_time)}"


def _format_package(package: PackageSummary) -> str:
    unit = "session" if package.kind == PackageKind.COACHING else "day"
    length = f"{package.length} {unit}{'' if package.length == 1 else 's'}"
    return f"{package.name}, {length}: {package.currency} {package.price:,.2f}"
