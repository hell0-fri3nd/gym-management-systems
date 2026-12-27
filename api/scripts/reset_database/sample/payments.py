from dataclasses import dataclass
from datetime import datetime
from uuid import uuid4

from sqlalchemy.ext.asyncio import AsyncSession

from app.attendance.guests.models import Guest
from app.billing.packages.models import Package
from app.billing.payments import PaymentMethod
from app.billing.payments.models import Payment
from app.core.audit import AuditEntry
from app.core.security import Role
from app.identity.users.models import User

from .journal import Actor, created, record_at, stamps


@dataclass(frozen=True, slots=True, kw_only=True)
class Purchase:
    buyer: User | Guest
    package: Package
    item_name: str
    method: PaymentMethod
    paid_at: datetime


async def receive_payment(session: AsyncSession, purchase: Purchase, staff: User) -> Payment:
    """Save what the Staff account received, with its event."""
    buyer, package = purchase.buyer, purchase.package
    column = "guest_id" if isinstance(buyer, Guest) else "member_user_id"
    payment = Payment(
        id=uuid4(),
        **{column: buyer.id},
        package_id=package.id,
        item_name=purchase.item_name,
        amount=package.price,
        method=purchase.method.value,
        received_by_user_id=staff.id,
        **stamps(purchase.paid_at, staff.id),
    )
    session.add(payment)
    # Memberships and coaching packs point at payments, so these go first
    await session.flush()
    values = {
        column: str(buyer.id),
        "person_name": buyer.name,
        "amount": str(package.price),
        "method": purchase.method.value,
    }
    entry = AuditEntry(
        action="payment.create",
        target_type="payments",
        target_id=payment.id,
        target_label=purchase.item_name,
        changes=created(**values),
    )
    record_at(session, purchase.paid_at, Actor.user(staff.id, Role.STAFF), entry)
    return payment
