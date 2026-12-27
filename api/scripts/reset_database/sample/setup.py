from dataclasses import dataclass
from datetime import datetime, time
from decimal import Decimal
from uuid import UUID, uuid4

from sqlalchemy.ext.asyncio import AsyncSession

from app.attendance.opening_hours.models import OpeningHour
from app.billing.packages import PackageKind
from app.billing.packages.models import Package
from app.coaching.coaches.models import CoachAvailability
from app.core.context import SYSTEM_ACTOR_ID

from .journal import stamps

WEEKDAYS = range(1, 8)
OPENING_TIME, CLOSING_TIME = time(6), time(22)
SESSION_MINUTES = 60
COACH_TIMES = ((time(9), time(12)), (time(16), time(20)))


@dataclass(frozen=True, slots=True)
class Packages:
    day_pass: Package
    monthly: Package
    coaching: Package


async def add_packages(session: AsyncSession, moment: datetime) -> Packages:
    """Add what the gym sells."""

    def build(name: str, kind: PackageKind, length: int, price: int) -> Package:
        return Package(
            id=uuid4(),
            name=name,
            kind=kind.value,
            length=length,
            price=Decimal(price),
            is_on_sale=True,
            **stamps(moment, SYSTEM_ACTOR_ID),
        )

    packages = Packages(
        day_pass=build("Day pass", PackageKind.DAY_PASS, 1, 150),
        monthly=build("Monthly", PackageKind.MEMBERSHIP, 30, 1500),
        coaching=build("Coaching, 10 sessions", PackageKind.COACHING, 10, 4000),
    )
    annual = build("Annual", PackageKind.MEMBERSHIP, 365, 9000)
    session.add_all([packages.day_pass, packages.monthly, packages.coaching, annual])
    # Payments point at packages, so these go first
    await session.flush()
    return packages


def add_opening_hours(session: AsyncSession, moment: datetime) -> None:
    """Open every day, 6 AM to 10 PM."""
    session.add_all(
        OpeningHour(
            weekday=weekday,
            opening_time=OPENING_TIME,
            closing_time=CLOSING_TIME,
            **stamps(moment, SYSTEM_ACTOR_ID),
        )
        for weekday in WEEKDAYS
    )


def add_availability(session: AsyncSession, moment: datetime, coach_id: UUID) -> None:
    """Open the coach's mornings and evenings, every day."""
    session.add_all(
        CoachAvailability(
            coach_user_id=coach_id,
            weekday=weekday,
            start_time=start,
            end_time=end,
            session_minutes=SESSION_MINUTES,
            **stamps(moment, coach_id),
        )
        for weekday in WEEKDAYS
        for start, end in COACH_TIMES
    )
