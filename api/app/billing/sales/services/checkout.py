from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.billing.packages import PackageDirectoryDep, PackageKind
from app.core.database import SessionDep
from app.core.exceptions import InvalidValueError

from ..schemas import CoachingPackSaleCreate, MembershipSaleCreate, PaymentCreate, SaleRead
from ..values import Sale
from .sale import SaleService


class CheckoutService:
    """The desk's sales, each in its own transaction. `SaleService` checks who may sell."""

    def __init__(
        self,
        session: SessionDep,
        packages: PackageDirectoryDep,
        sales: Annotated[SaleService, Depends()],
    ) -> None:
        self.session = session
        self.packages = packages
        self.sales = sales

    async def record_payment(self, body: PaymentCreate) -> SaleRead:
        """Sell any package to a member, or a day pass to a guest."""
        return await self._sell(Sale(**body.model_dump()))

    async def sell_membership(self, member_id: UUID, body: MembershipSaleCreate) -> SaleRead:
        """Give the member a new membership, or renew the one they have."""
        await self._require_kind(body.package_id, PackageKind.MEMBERSHIP)
        return await self._sell(Sale(member_user_id=member_id, **body.model_dump()))

    async def sell_coaching_pack(self, member_id: UUID, body: CoachingPackSaleCreate) -> SaleRead:
        """Sell the member coaching sessions with one coach."""
        await self._require_kind(body.package_id, PackageKind.COACHING)
        return await self._sell(Sale(member_user_id=member_id, **body.model_dump()))

    async def _sell(self, sale: Sale) -> SaleRead:
        result = await self.sales.sell(sale)
        await self.session.commit()
        return SaleRead.model_validate(result)

    async def _require_kind(self, package_id: UUID, kind: PackageKind) -> None:
        package = await self.packages.get(package_id)
        if package is not None and package.kind != kind:
            raise InvalidValueError(
                "wrong_package_kind", f"Choose a {kind} package.", "package_id"
            )
