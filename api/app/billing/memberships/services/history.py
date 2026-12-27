from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import func, select

from app.billing.packages import PackageDirectoryDep
from app.core.clock import manila_today
from app.core.database import SessionDep
from app.core.exceptions import NotFoundError
from app.core.pagination import Page
from app.core.security import CurrentUser, Role, has_role
from app.identity.users import UserDirectory

from ..models import Membership
from ..schemas import MembershipListParams, MembershipRead
from ..values import MembershipState


class MembershipHistoryService:
    """Every membership a member bought, cancelled ones included."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        packages: PackageDirectoryDep,
        users: Annotated[UserDirectory, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.packages = packages
        self.users = users

    async def list(self, member_id: UUID, params: MembershipListParams) -> Page[MembershipRead]:
        """Return one page. Raises `NotFoundError` for someone else's, except to Staff, Admins."""
        may_see = self.user.id == member_id or has_role(self.user, Role.STAFF, Role.ADMIN)
        if not may_see or await self.users.get(member_id) is None:
            raise NotFoundError("member_not_found", "Member not found.")

        is_theirs = Membership.member_user_id == member_id
        total = await self.session.scalar(
            select(func.count()).select_from(Membership).where(is_theirs)
        )
        column = Membership.starts_on
        order = column.desc() if params.sort.startswith("-") else column.asc()
        statement = (
            select(Membership)
            .where(is_theirs)
            .order_by(order, Membership.created_at.desc(), Membership.id)
            .offset(params.offset)
            .limit(params.size)
        )
        rows = (await self.session.scalars(statement)).all()
        packages = await self.packages.get_many({row.package_id for row in rows})
        items = [_read(row, packages[row.package_id].name) for row in rows]
        return Page(items=items, page=params.page, size=params.size, total=total or 0)


def _read(row: Membership, package_name: str) -> MembershipRead:
    is_cancelled = row.cancelled_at is not None
    return MembershipRead(
        id=row.id,
        package_id=row.package_id,
        package_name=package_name,
        payment_id=row.payment_id,
        starts_on=row.starts_on,
        ends_on=row.ends_on,
        status=None if is_cancelled else MembershipState.on(manila_today(), row.ends_on),
        cancelled_at=row.cancelled_at,
    )
