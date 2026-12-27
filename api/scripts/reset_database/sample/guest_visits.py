from datetime import datetime, timedelta
from itertools import product
from uuid import uuid4

from app.attendance.guests.models import Guest
from app.attendance.visit_events import Person, PersonType, VisitAction, VisitMark, VisitMethod
from app.billing.packages.models import Package
from app.billing.payments import PaymentMethod
from app.core.context import SYSTEM_ACTOR_ID
from app.core.security import Role
from app.identity.users.models import User

from .arrivals import list_arrivals
from .journal import ANONYMOUS, Actor, stamps
from .payments import Purchase, receive_payment
from .timeframe import DAYS
from .visits import VisitJournal

FIRST_NAMES = ("Ana", "Carlo", "Jun", "Liza", "Noel", "Nina", "Mark", "Grace")
LAST_NAMES = ("Garcia", "Dizon", "Reyes", "Tan", "Bautista", "Castro")
# Enough people that nobody comes twice in a day
GUEST_NAMES = [f"{first} {last}" for last, first in product(LAST_NAMES, FIRST_NAMES)]
DESK_WAIT = timedelta(minutes=3)


class GuestVisits:
    """The walk-ins, so the Staff account has a desk to run and the gym has peak hours."""

    def __init__(self, journal: VisitJournal, staff: User, day_pass: Package) -> None:
        self.journal = journal
        self.session = journal.session
        self.timeframe = journal.timeframe
        self.staff = staff
        self.day_pass = day_pass

    async def add_all(self, moment: datetime) -> None:
        """Add the guests, first seen at `moment`, and their visits."""
        guests = [_build_guest(number, name, moment) for number, name in enumerate(GUEST_NAMES)]
        self.session.add_all(guests)
        for day in range(DAYS):
            for place, arrival in enumerate(list_arrivals(self.timeframe.day(day))):
                turn = day * 7 + place
                method = PaymentMethod.CASH if turn % 3 else PaymentMethod.GCASH
                starts_at = self.timeframe.at(day, arrival.clock_time)
                await self._visit(guests[turn % len(guests)], method, starts_at, arrival.stay)

    async def _visit(
        self, guest: Guest, method: PaymentMethod, arrival: datetime, stay: timedelta
    ) -> None:
        mark = VisitMark(
            visit_id=uuid4(),
            email=guest.email,
            contact_number=guest.contact_number,
            method=VisitMethod.QR_FORM,
            person=Person(type=PersonType.GUEST, id=guest.id, name=guest.name),
        )
        self.journal.add(VisitAction.REQUEST, mark, arrival, ANONYMOUS)
        paid_at = arrival + DESK_WAIT
        if not self.timeframe.has_happened(paid_at):
            return
        purchase = Purchase(
            buyer=guest,
            package=self.day_pass,
            item_name=f"{self.day_pass.name}, walk-in",
            method=method,
            paid_at=paid_at,
        )
        payment = await receive_payment(self.session, purchase, self.staff)
        staff = Actor.user(self.staff.id, Role.STAFF)
        leaves_at = paid_at + stay
        self.journal.add(VisitAction.CHECK_IN, mark.paid_with(payment.id), paid_at, staff)
        self.journal.add(VisitAction.LEAVE_REQUEST, mark, leaves_at, ANONYMOUS)
        self.journal.add(VisitAction.CHECK_OUT, mark, leaves_at + DESK_WAIT, staff)


def _build_guest(number: int, name: str, moment: datetime) -> Guest:
    return Guest(
        id=uuid4(),
        name=name,
        email=f"{name.lower().replace(' ', '.')}@example.com",
        contact_number=f"09170001{number:03}",
        consented_at=moment,
        **stamps(moment, SYSTEM_ACTOR_ID),
    )
