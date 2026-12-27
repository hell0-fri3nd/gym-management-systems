from sqlalchemy import Select
from sqlalchemy.ext.asyncio import AsyncSession

from app.billing.packages import PackageDirectory
from app.core.clock import manila_today

from ..models import Membership
from ..values import MembershipState, MembershipSummary


async def summarize(
    session: AsyncSession, packages: PackageDirectory, statement: Select[tuple[Membership]]
) -> list[MembershipSummary]:
    """Read the memberships, with their package's name and today's state."""
    today = manila_today()
    memberships = (await session.scalars(statement)).all()
    sold = await packages.get_many({row.package_id for row in memberships})
    return [
        MembershipSummary(
            id=row.id,
            member_user_id=row.member_user_id,
            package_id=row.package_id,
            package_name=sold[row.package_id].name,
            starts_on=row.starts_on,
            ends_on=row.ends_on,
            state=MembershipState.on(today, row.ends_on),
        )
        for row in memberships
    ]
