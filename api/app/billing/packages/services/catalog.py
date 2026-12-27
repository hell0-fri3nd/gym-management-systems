from collections.abc import Collection
from uuid import UUID

from sqlalchemy import Select, func, select

from app.core.clock import at_manila, manila_today
from app.core.database import SessionDep
from app.core.exceptions import NotFoundError
from app.core.pagination import Page
from app.core.security import CurrentUser, Role, has_role

from ..._payment_rows import payment_rows
from ..models import Package
from ..schemas import PackageListItem, PackageListParams, PackageRead

SORT_COLUMNS = {
    "name": Package.name,
    "price": Package.price,
    "created_at": Package.created_at,
}


class PackageService:
    """What the gym sells: day passes, memberships and coaching."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def list(self, params: PackageListParams) -> Page[PackageListItem]:
        """Return one page of packages. Only Staff and Admins also get the hidden ones."""
        statement = self._visible()
        if params.kind is not None:
            statement = statement.where(Package.kind == params.kind)
        total = await self.session.scalar(select(func.count()).select_from(statement.subquery()))

        column = SORT_COLUMNS[params.sort.removeprefix("-")]
        order = column.desc() if params.sort.startswith("-") else column.asc()
        page = statement.order_by(order, Package.id).offset(params.offset).limit(params.size)
        packages = (await self.session.scalars(page)).all()
        sold = await self._count_sold_this_month([package.id for package in packages])
        items = [PackageListItem.model_validate(package) for package in packages]
        if has_role(self.user, Role.ADMIN):
            items = [
                item.model_copy(update={"sold_this_month": sold.get(item.id, 0)})
                for item in items
            ]
        return Page(items=items, page=params.page, size=params.size, total=total or 0)

    async def get(self, package_id: UUID) -> PackageRead:
        """Return one package. Raises `NotFoundError`, also for a hidden one a member asks for."""
        statement = self._visible().where(Package.id == package_id)
        if (package := (await self.session.scalars(statement)).first()) is None:
            raise NotFoundError("package_not_found", "Package not found.")
        return PackageRead.model_validate(package)

    def _visible(self) -> Select[tuple[Package]]:
        statement = select(Package)
        if has_role(self.user, Role.STAFF, Role.ADMIN):
            return statement
        return statement.where(Package.is_on_sale)

    async def _count_sold_this_month(self, package_ids: Collection[UUID]) -> dict[UUID, int]:
        if not package_ids or not has_role(self.user, Role.ADMIN):
            return {}
        statement = (
            select(payment_rows.c.package_id, func.count())
            .where(
                payment_rows.c.package_id.in_(package_ids),
                payment_rows.c.created_at >= at_manila(manila_today().replace(day=1)),
                payment_rows.c.cancelled_at.is_(None),
            )
            .group_by(payment_rows.c.package_id)
        )
        return {package_id: count for package_id, count in await self.session.execute(statement)}
