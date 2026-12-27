from datetime import date
from uuid import UUID

from sqlalchemy import ColumnElement, Select, and_, exists, func, select
from sqlalchemy.ext.asyncio import AsyncSession
from sqlalchemy.orm import aliased

from ..models import Membership
from ..values import EXPIRING_WINDOW, MembershipState


def select_current(day: date) -> Select[tuple[Membership]]:
    """Select one row per member: the membership running that day, else the last to end."""
    # Memberships of one member never overlap, so the latest end is the running one's
    return (
        select(Membership)
        .where(Membership.cancelled_at.is_(None), Membership.starts_on <= day)
        .distinct(Membership.member_user_id)
        .order_by(Membership.member_user_id, Membership.ends_on.desc())
    )


def includes_day(day: date) -> ColumnElement[bool]:
    """Match the memberships, not cancelled, that cover a day."""
    return and_(
        Membership.starts_on <= day,
        Membership.ends_on >= day,
        Membership.cancelled_at.is_(None),
    )


def is_in_state(
    ends_on: ColumnElement[date], state: MembershipState, day: date
) -> ColumnElement[bool]:
    """Match an end date by state: the SQL form of `MembershipState.on`."""
    match state:
        case MembershipState.EXPIRED:
            return ends_on < day
        case MembershipState.EXPIRING:
            return ends_on.between(day, day + EXPIRING_WINDOW)
        case MembershipState.ACTIVE:
            return ends_on > day + EXPIRING_WINDOW


def is_renewed(
    member_user_id: ColumnElement[UUID], ends_on: ColumnElement[date]
) -> ColumnElement[bool]:
    """Match a membership whose member already has a later one."""
    later = aliased(Membership)
    return exists().where(
        later.member_user_id == member_user_id,
        later.cancelled_at.is_(None),
        later.starts_on > ends_on,
    )


async def lock_memberships(session: AsyncSession, member_id: UUID) -> None:
    """Make other sales and cancellations for this member wait until the transaction ends."""
    key = func.hashtextextended(f"billing.memberships:{member_id}", 0)
    await session.execute(select(func.pg_advisory_xact_lock(key)))
