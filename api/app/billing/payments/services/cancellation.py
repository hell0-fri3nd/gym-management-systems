from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import select

from app.core.audit import AuditEntry, record
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.exceptions import ConflictError, NotFoundError

from ..models import Payment
from ..schemas import PaymentCancel, PaymentRead
from ._approval import CancellationApproval
from ._effects import CancellationEffects
from ._payer import describe_payer
from ._reader import PaymentReader


class PaymentCancellationService:
    """Cancels a payment entered by mistake. The payment stays, with who cancelled it and why."""

    def __init__(
        self,
        session: SessionDep,
        approval: Annotated[CancellationApproval, Depends()],
        effects: Annotated[CancellationEffects, Depends()],
        reader: Annotated[PaymentReader, Depends()],
    ) -> None:
        self.session = session
        self.approval = approval
        self.effects = effects
        self.reader = reader

    async def cancel(self, payment_id: UUID, body: PaymentCancel) -> PaymentRead:
        """Cancel the payment and take back what it bought, in one transaction.

        Raises `NotFoundError`, or `ConflictError` when it was already cancelled.
        """
        admin_id = await self.approval.approve(body.password)
        payment = await self._lock(payment_id)
        cancelled_at = utc_now()
        payment.cancelled_at = cancelled_at
        payment.cancelled_by_user_id = admin_id
        payment.cancel_reason = body.reason
        await self.session.flush()
        await self.effects.reverse(payment.id, cancelled_at)
        cancelled = (await self.reader.read([payment]))[0]
        self._record(payment, cancelled.person_name)
        await self.session.commit()
        return cancelled

    async def _lock(self, payment_id: UUID) -> Payment:
        statement = select(Payment).where(Payment.id == payment_id).with_for_update()
        if (payment := (await self.session.scalars(statement)).first()) is None:
            raise NotFoundError("payment_not_found", "Payment not found.")
        if payment.cancelled_at is not None:
            raise ConflictError("payment_already_cancelled", "This payment is already cancelled.")
        return payment

    def _record(self, payment: Payment, person_name: str | None) -> None:
        # Who paid and how much did not change: the same before and after
        payer = describe_payer(payment, person_name)
        cancelled = {
            "cancelled_at": str(payment.cancelled_at),
            "cancelled_by_user_id": str(payment.cancelled_by_user_id),
        }
        entry = AuditEntry(
            action="payment.cancel",
            reason=payment.cancel_reason,
            target_type="payments",
            target_id=payment.id,
            target_label=payment.item_name,
            changes={
                **{name: {"before": value, "after": value} for name, value in payer.items()},
                **{name: {"before": None, "after": value} for name, value in cancelled.items()},
            },
        )
        record(self.session, entry)
