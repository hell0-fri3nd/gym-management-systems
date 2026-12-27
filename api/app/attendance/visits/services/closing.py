from datetime import date, datetime, timedelta

from app.attendance.opening_hours import OpeningHoursDirectory
from app.attendance.visit_events import (
    Visit,
    VisitAction,
    VisitMark,
    VisitReader,
    lock_contacts,
    record_visit,
)
from app.core.clock import MANILA, at_manila, manila_today, utc_now
from app.core.database import SessionDep

# Long enough to catch up after the job did not run. Older open visits read as closed anyway
CATCH_UP = timedelta(days=7)


class VisitClosing:
    """Closes the visits still open at closing time. For a job: it takes no user."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session
        self.reader = VisitReader(session)
        self.opening_hours = OpeningHoursDirectory(session)

    async def close_open_visits(self) -> int:
        """Record `visit.close` on each open visit whose day is over. Returns how many."""
        if not (due := await self._list_due()):
            return 0
        await lock_contacts(self.session, *(contact for visit in due for contact in visit.contacts))
        # Read again: some may have checked out while this waited for the locks
        locked = {visit.id for visit in due}
        still_open = [visit for visit in await self._list_due() if visit.id in locked]
        for visit in still_open:
            record_visit(self.session, VisitAction.CLOSE, VisitMark.of(visit))
        await self.session.commit()
        return len(still_open)

    async def _list_due(self) -> list[Visit]:
        visits = await self.reader.list_unsettled(at_manila(manila_today()) - CATCH_UP)
        ends = {day: await self._read_end(day) for day in {_day_of(visit) for visit in visits}}
        now = utc_now()
        return [visit for visit in visits if ends[_day_of(visit)] <= now]

    async def _read_end(self, day: date) -> datetime:
        """Return the day's closing time, or midnight when it has none."""
        hours = await self.opening_hours.for_day(day)
        if hours is None or hours.closing_time is None:
            return at_manila(day + timedelta(days=1))
        return at_manila(day, hours.closing_time)


def _day_of(visit: Visit) -> date:
    return visit.started_at.astimezone(MANILA).date()
