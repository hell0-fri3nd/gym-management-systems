from datetime import timedelta
from typing import Annotated

from fastapi import Depends

from app.billing.memberships import MembershipPeriod
from app.billing.packages import PackageSummary
from app.billing.payments import NewPayment, PaymentRecorderDep
from app.core.database import SessionDep
from app.core.models import AuditEvent
from app.core.rate_limit import RateLimit, enforce_rate_limit
from app.core.security import CurrentUser, Role, require_role

from ..values import Sale, SaleResult
from ._goods import Goods
from ._offer import OfferCheck

SALE_LIMIT = RateLimit(action="payment.create", limit=60, window=timedelta(minutes=5))


class SaleService:
    """Sells a package: records the payment and gives the person what they paid for."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        payments: PaymentRecorderDep,
        offers: Annotated[OfferCheck, Depends()],
        goods: Annotated[Goods, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.payments = payments
        self.offers = offers
        self.goods = goods

    async def sell(self, sale: Sale) -> SaleResult:
        """Sell at today's price. Does not commit: it joins the caller's transaction.

        Raises `NotFoundError` for an unknown person or package, `ConflictError` when the
        package is hidden or the dates overlap, and `InvalidValueError` for a wrong choice.
        """
        require_role(self.user, Role.STAFF, Role.ADMIN)
        await enforce_rate_limit(self.session, SALE_LIMIT, AuditEvent.actor_id == self.user.id)
        offer = await self.offers.require(sale)
        package = offer.package
        period = await self.goods.prepare(sale, package)
        payment = NewPayment(
            member_user_id=sale.member_user_id,
            guest_id=sale.guest_id,
            person_name=offer.person_name,
            package_id=package.id,
            item_name=_name_item(sale, package, period),
            amount=package.price,
            currency=package.currency,
            method=sale.method,
        )
        paid = SaleResult(
            payment_id=await self.payments.record(payment),
            amount=package.price,
            currency=package.currency,
        )
        return await self.goods.give(sale, package, paid, period)


def _name_item(sale: Sale, package: PackageSummary, period: MembershipPeriod | None) -> str:
    if sale.guest_id is not None:
        return f"{package.name}, walk-in"
    if period is None:
        return package.name
    return f"{package.name}, {'renewal' if period.is_renewal else 'new member'}"
