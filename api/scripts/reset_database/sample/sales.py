from datetime import datetime, timedelta
from uuid import UUID, uuid4

from sqlalchemy.ext.asyncio import AsyncSession

from app.billing.coaching_packs.models import CoachingPack
from app.billing.memberships.models import Membership
from app.billing.packages.models import Package
from app.billing.payments import PaymentMethod
from app.core.audit import AuditEntry
from app.core.clock import MANILA
from app.core.security import Role

from .journal import Actor, created, record_at, stamps
from .payments import Purchase, receive_payment
from .people import People


class SampleSales:
    """What the Staff account sold to the member."""

    def __init__(self, session: AsyncSession, people: People) -> None:
        self.session = session
        self.people = people

    async def sell_membership(self, package: Package, moment: datetime) -> None:
        """Sell a membership that starts that day."""
        purchase = Purchase(
            buyer=self.people.member,
            package=package,
            item_name=f"{package.name}, new member",
            method=PaymentMethod.CASH,
            paid_at=moment,
        )
        payment = await receive_payment(self.session, purchase, self.people.staff)
        starts_on = moment.astimezone(MANILA).date()
        values = {
            "member_user_id": self.people.member.id,
            "payment_id": payment.id,
            "starts_on": starts_on,
            "ends_on": starts_on + timedelta(days=package.length - 1),
        }
        stamped = stamps(moment, self.people.staff.id)
        row = Membership(id=uuid4(), package_id=package.id, **values, **stamped)
        self.session.add(row)
        entry = AuditEntry(
            action="membership.create",
            target_type="memberships",
            target_id=row.id,
            # str() writes a date as isoformat() does
            changes=created(**{name: str(value) for name, value in values.items()}),
        )
        self._record(moment, entry)

    async def sell_coaching(self, package: Package, moment: datetime) -> UUID:
        """Sell a pack of sessions with the sample coach. Returns the pack's id."""
        purchase = Purchase(
            buyer=self.people.member,
            package=package,
            item_name=package.name,
            method=PaymentMethod.GCASH,
            paid_at=moment,
        )
        payment = await receive_payment(self.session, purchase, self.people.staff)
        ids = {
            "member_user_id": self.people.member.id,
            "coach_user_id": self.people.coach.id,
            "payment_id": payment.id,
        }
        row = CoachingPack(
            id=uuid4(),
            package_id=package.id,
            session_count=package.length,
            **ids,
            **stamps(moment, self.people.staff.id),
        )
        self.session.add(row)
        shown = {name: str(value) for name, value in ids.items()}
        entry = AuditEntry(
            action="coaching_pack.create",
            target_type="coaching_packs",
            target_id=row.id,
            changes=created(**shown, session_count=package.length),
        )
        self._record(moment, entry)
        return row.id

    def _record(self, moment: datetime, entry: AuditEntry) -> None:
        record_at(self.session, moment, Actor.user(self.people.staff.id, Role.STAFF), entry)
