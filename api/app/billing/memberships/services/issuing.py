from datetime import date, timedelta
from uuid import UUID

from sqlalchemy import func, select

from app.core.audit import AuditEntry, record
from app.core.clock import manila_today
from app.core.database import SessionDep
from app.core.exceptions import ConflictError, InvalidValueError

from ..models import Membership
from ..values import MembershipPeriod, NewMembership
from ._shared import lock_memberships


class MembershipIssuing:
    """Gives a member the membership they paid for. Never commits: the sale does."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def plan(
        self, member_id: UUID, length: int, starts_on: date | None = None
    ) -> MembershipPeriod:
        """Return the dates of the member's next membership, and keep them free until commit.

        It starts today, or the day after the last one ends. `starts_on` may only be later.
        """
        await lock_memberships(self.session, member_id)
        statement = select(func.max(Membership.ends_on)).where(
            Membership.member_user_id == member_id, Membership.cancelled_at.is_(None)
        )
        last_day = await self.session.scalar(statement)
        today = manila_today()
        earliest = max(today, last_day + timedelta(days=1)) if last_day else today
        start = starts_on or earliest
        if start < today:
            raise InvalidValueError(
                "start_date_passed", "The start date has already passed.", "starts_on"
            )
        if start < earliest:
            raise ConflictError(
                "membership_overlap",
                f"This member already has a membership until {last_day:%B %d, %Y}.",
            )
        return MembershipPeriod(
            starts_on=start, ends_on=_last_day(start, length), is_renewal=last_day is not None
        )

    async def issue(self, new: NewMembership) -> UUID:
        """Save the membership for a period from `plan` in the same transaction. Returns its id."""
        membership = Membership(
            member_user_id=new.member_user_id,
            package_id=new.package_id,
            payment_id=new.payment_id,
            starts_on=new.period.starts_on,
            ends_on=new.period.ends_on,
        )
        self.session.add(membership)
        await self.session.flush()
        changes = {
            "member_user_id": {"before": None, "after": str(new.member_user_id)},
            "payment_id": {"before": None, "after": str(new.payment_id)},
            "starts_on": {"before": None, "after": new.period.starts_on.isoformat()},
            "ends_on": {"before": None, "after": new.period.ends_on.isoformat()},
        }
        entry = AuditEntry(
            action="membership.create",
            target_type="memberships",
            target_id=membership.id,
            changes=changes,
        )
        record(self.session, entry)
        return membership.id


def _last_day(starts_on: date, length: int) -> date:
    try:
        return starts_on + timedelta(days=length - 1)
    except OverflowError as error:
        raise InvalidValueError(
            "invalid_start_date", "The start date is too far ahead.", "starts_on"
        ) from error
