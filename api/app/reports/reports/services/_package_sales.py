from collections import defaultdict
from collections.abc import Collection
from uuid import UUID

from app.billing.payments import PaymentSummary

from ..schemas import PackageSales
from ._directories import PackagesDep
from ._takings import add_up


class SalesByPackage:
    """What each package sold."""

    def __init__(self, packages: PackagesDep) -> None:
        self.packages = packages

    async def list_all(self, payments: Collection[PaymentSummary]) -> list[PackageSales]:
        """Return the packages in these payments, the highest total first."""
        by_package: defaultdict[UUID, list[PaymentSummary]] = defaultdict(list)
        for payment in payments:
            by_package[payment.package_id].append(payment)
        packages = await self.packages.get_many(by_package.keys())
        rows = [
            PackageSales(
                package_id=package_id,
                name=package.name if package else sold[0].item_name,
                price=package.price if package else None,
                sold=len(sold),
                total=add_up(sold).total,
            )
            for package_id, sold in by_package.items()
            for package in (packages.get(package_id),)
        ]
        return sorted(rows, key=lambda row: row.total, reverse=True)
