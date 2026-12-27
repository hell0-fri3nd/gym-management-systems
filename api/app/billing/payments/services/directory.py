from datetime import datetime
from uuid import UUID

from sqlalchemy import Select, select

from app.billing.packages import PackageDirectoryDep
from app.core.database import SessionDep

from ..models import Payment
from ..values import PaymentSummary


class PaymentDirectory:
    """Payments for the other resources, cancelled ones included. Checks no permission."""

    def __init__(self, session: SessionDep, packages: PackageDirectoryDep) -> None:
        self.session = session
        self.packages = packages

    async def get(self, payment_id: UUID) -> PaymentSummary | None:
        """Return the payment, or None when there is none."""
        statement = select(Payment).where(Payment.id == payment_id)
        return next(iter(await self._summarize(statement)), None)

    async def list_between(self, starts_at: datetime, ends_at: datetime) -> list[PaymentSummary]:
        """Return the payments from `starts_at` up to, not including, `ends_at`, oldest first."""
        statement = (
            select(Payment)
            .where(Payment.created_at >= starts_at, Payment.created_at < ends_at)
            .order_by(Payment.created_at, Payment.id)
        )
        return await self._summarize(statement)

    async def _summarize(self, statement: Select[tuple[Payment]]) -> list[PaymentSummary]:
        payments = (await self.session.scalars(statement)).all()
        packages = await self.packages.get_many({payment.package_id for payment in payments})
        return [
            PaymentSummary(
                id=payment.id,
                member_user_id=payment.member_user_id,
                guest_id=payment.guest_id,
                package_id=payment.package_id,
                package_kind=packages[payment.package_id].kind,
                item_name=payment.item_name,
                amount=payment.amount,
                currency=payment.currency,
                method=payment.method,
                received_by_user_id=payment.received_by_user_id,
                created_at=payment.created_at,
                cancelled_at=payment.cancelled_at,
            )
            for payment in payments
        ]
