from collections.abc import Collection
from uuid import UUID

from sqlalchemy import select

from app.core.database import SessionDep

from ..models import Package
from ..values import PackageSummary


class PackageDirectory:
    """Packages for the other resources. Needs no signed-in user and checks no permission."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def get(self, package_id: UUID) -> PackageSummary | None:
        """Return the package, on sale or hidden, or None when there is none."""
        return (await self.get_many([package_id])).get(package_id)

    async def get_many(self, package_ids: Collection[UUID]) -> dict[UUID, PackageSummary]:
        """Return the packages that exist, by id."""
        if not package_ids:
            return {}
        statement = select(Package).where(Package.id.in_(set(package_ids)))
        return {
            package.id: _summarize(package) for package in await self.session.scalars(statement)
        }

    async def list_on_sale(self) -> list[PackageSummary]:
        """Return what the gym sells today, cheapest first."""
        statement = (
            select(Package).where(Package.is_on_sale).order_by(Package.price, Package.name)
        )
        return [_summarize(package) for package in await self.session.scalars(statement)]


def _summarize(package: Package) -> PackageSummary:
    return PackageSummary(
        id=package.id,
        name=package.name,
        kind=package.kind,
        length=package.length,
        price=package.price,
        currency=package.currency,
        is_on_sale=package.is_on_sale,
    )
