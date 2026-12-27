from datetime import time

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.clock import manila_today, utc_now

from .coaching import SampleCoaching
from .guest_visits import GuestVisits
from .member_visits import add_member_visits
from .people import load_people
from .sales import SampleSales
from .setup import OPENING_TIME, add_availability, add_opening_hours, add_packages
from .timeframe import Timeframe
from .visits import VisitJournal

MEMBERSHIP_SOLD, COACHING_SOLD = time(8), time(8, 5)


async def add_history(session: AsyncSession) -> None:
    """Add 14 days of work for the sample accounts, in one transaction."""
    timeframe = Timeframe(today=manila_today(), now=utc_now())
    opened_at = timeframe.at(0, OPENING_TIME)
    people = await load_people(session, opened_at)
    packages = await add_packages(session, opened_at)
    add_opening_hours(session, opened_at)
    add_availability(session, opened_at, people.coach.id)

    sales = SampleSales(session, people)
    await sales.sell_membership(packages.monthly, timeframe.at(0, MEMBERSHIP_SOLD))
    pack_id = await sales.sell_coaching(packages.coaching, timeframe.at(0, COACHING_SOLD))
    SampleCoaching(session, people, timeframe).add_all(pack_id)

    journal = VisitJournal(session, timeframe)
    add_member_visits(journal, people, timeframe)
    await GuestVisits(journal, people.staff, packages.day_pass).add_all(opened_at)
    await session.commit()
