from uuid import UUID

from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.security import CurrentUser

from ..models import Payment
from ..values import NewPayment
from ._payer import describe_payer


class PaymentRecorder:
    """Writes down money received by the signed-in user. Never commits: the sale does."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def record(self, new: NewPayment) -> UUID:
        """Save the payment and return its id. The caller has checked the buyer and package."""
        payment = Payment(
            member_user_id=new.member_user_id,
            guest_id=new.guest_id,
            package_id=new.package_id,
            item_name=new.item_name,
            amount=new.amount,
            currency=new.currency,
            method=new.method.value,
            received_by_user_id=self.user.id,
        )
        self.session.add(payment)
        await self.session.flush()
        values = describe_payer(payment, new.person_name) | {"method": new.method.value}
        entry = AuditEntry(
            action="payment.create",
            target_type="payments",
            target_id=payment.id,
            target_label=new.item_name,
            changes={name: {"before": None, "after": value} for name, value in values.items()},
        )
        record(self.session, entry)
        return payment.id
