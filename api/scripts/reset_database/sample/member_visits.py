from dataclasses import dataclass
from datetime import time, timedelta
from uuid import uuid4

from app.attendance.visit_events import Person, PersonType, VisitAction, VisitMark, VisitMethod
from app.core.security import Role

from .journal import ANONYMOUS, SYSTEM, Actor
from .people import People
from .setup import CLOSING_TIME
from .timeframe import Timeframe
from .visits import VisitJournal


@dataclass(frozen=True, slots=True)
class VisitPlan:
    """`minutes` is None when the member forgot to check out."""

    day: int
    start: time
    minutes: int | None
    method: VisitMethod


MEMBER_VISITS = (
    VisitPlan(0, time(8, 15), 75, VisitMethod.STAFF),
    VisitPlan(1, time(16, 45), 90, VisitMethod.APP),
    VisitPlan(3, time(16, 45), 90, VisitMethod.QR_FORM),
    VisitPlan(4, time(18, 10), 85, VisitMethod.APP),
    VisitPlan(5, time(9), None, VisitMethod.APP),
    VisitPlan(7, time(16, 45), 90, VisitMethod.APP),
    VisitPlan(8, time(18, 30), 70, VisitMethod.QR_FORM),
    VisitPlan(10, time(17, 20), 95, VisitMethod.APP),
    VisitPlan(11, time(7, 5), 60, VisitMethod.STAFF),
    VisitPlan(12, time(16, 45), 90, VisitMethod.APP),
    VisitPlan(13, time(16, 45), 90, VisitMethod.APP),
)


def add_member_visits(journal: VisitJournal, people: People, timeframe: Timeframe) -> None:
    """Add the member's visits. The membership covers them all, so nobody has to wait."""
    member = people.member
    person = Person(type=PersonType.MEMBER, id=member.id, name=member.name)
    actors = {
        VisitMethod.APP: Actor.user(member.id, Role.MEMBER),
        VisitMethod.QR_FORM: ANONYMOUS,
        VisitMethod.STAFF: Actor.user(people.staff.id, Role.STAFF),
    }
    for plan in MEMBER_VISITS:
        starts_at = timeframe.at(plan.day, plan.start)
        mark = VisitMark(
            visit_id=uuid4(),
            email=member.email,
            contact_number=member.contact_number,
            method=plan.method,
            person=person,
        )
        journal.add(VisitAction.CHECK_IN, mark, starts_at, actors[plan.method])
        if plan.minutes is None:
            journal.add(VisitAction.CLOSE, mark, timeframe.at(plan.day, CLOSING_TIME), SYSTEM)
            continue
        ends_at = starts_at + timedelta(minutes=plan.minutes)
        journal.add(VisitAction.CHECK_OUT, mark, ends_at, actors[plan.method])
