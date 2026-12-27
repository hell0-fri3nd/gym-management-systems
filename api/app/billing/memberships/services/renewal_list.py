from typing import Annotated

from fastapi import Depends
from sqlalchemy import func, or_, select
from sqlalchemy.orm import aliased

from app.billing.packages import PackageDirectoryDep
from app.core.clock import manila_today
from app.core.database import SessionDep
from app.core.pagination import Page
from app.core.security import CurrentUser, Role, require_role
from app.identity.users import UserDirectory, UserSummary

from ..models import Membership
from ..schemas import RenewalListParams, RenewalRead
from ..values import MembershipState
from ._shared import is_in_state, is_renewed, select_current

DUE_STATES = [MembershipState.EXPIRING, MembershipState.EXPIRED]


class MembershipService:
    """The renewal list: who is expiring or expired, and has not renewed yet."""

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

    async def list_renewals(self, params: RenewalListParams) -> Page[RenewalRead]:
        """Return one page of members to renew, with how to reach them."""
        require_role(self.user, Role.STAFF, Role.ADMIN)
        today = manila_today()
        current = aliased(Membership, select_current(today).subquery())
        states = [MembershipState(params.status)] if params.status else DUE_STATES
        statement = select(current).where(
            or_(*(is_in_state(current.ends_on, state, today) for state in states)),
            ~is_renewed(current.member_user_id, current.ends_on),
        )
        total = await self.session.scalar(select(func.count()).select_from(statement.subquery()))

        order = current.ends_on.desc() if params.sort.startswith("-") else current.ends_on.asc()
        page = statement.order_by(order, current.id).offset(params.offset).limit(params.size)
        rows = (await self.session.scalars(page)).all()
        packages = await self.packages.get_many({row.package_id for row in rows})
        members = await self.users.get_many({row.member_user_id for row in rows})
        items = [
            _read(row, packages[row.package_id].name, members.get(row.member_user_id))
            for row in rows
        ]
        return Page(items=items, page=params.page, size=params.size, total=total or 0)


def _read(row: Membership, package_name: str, member: UserSummary | None) -> RenewalRead:
    return RenewalRead(
        membership_id=row.id,
        member_user_id=row.member_user_id,
        member_name=member.name if member else None,
        contact_number=member.contact_number if member else None,
        email=member.email if member else None,
        account_number=member.account_number if member else None,
        package_id=row.package_id,
        package_name=package_name,
        ends_on=row.ends_on,
        status=MembershipState.on(manila_today(), row.ends_on),
    )
