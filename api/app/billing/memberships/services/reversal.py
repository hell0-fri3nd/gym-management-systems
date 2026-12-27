from datetime import date, datetime, timedelta
from uuid import UUID

from sqlalchemy import func, select

from app.core.audit import AuditEntry, record
from app.core.clock import MANILA, manila_today
from app.core.database import SessionDep

from ..models import Membership
from ._shared import lock_memberships

ONE_DAY = timedelta(days=1)


class MembershipReversal:
    """Takes back the membership of a cancelled payment. Never commits: the cancellation does."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def reverse(self, payment_id: UUID, cancelled_at: datetime) -> None:
        """Cancel the payment's membership, if it bought one, and move later ones earlier."""
        paid = Membership.payment_id == payment_id
        member_id = await self.session.scalar(select(Membership.member_user_id).where(paid))
        if member_id is None:
            return
        # Read the dates only under the lock: another cancellation may be moving them
        await lock_memberships(self.session, member_id)
        membership = (await self.session.scalars(select(Membership).where(paid))).one()
        membership.cancelled_at = cancelled_at
        self._record(
            "membership.cancel",
            membership,
            {"cancelled_at": {"before": None, "after": cancelled_at.isoformat()}},
        )
        await self._move_later_ones(membership)
        await self.session.flush()

    async def _move_later_ones(self, cancelled: Membership) -> None:
        """Give the renewals that waited for this one the dates they would have had without it.

        One that has started, or whose later start was chosen on purpose, stays as it is.
        """
        live = (
            Membership.member_user_id == cancelled.member_user_id,
            Membership.cancelled_at.is_(None),
        )
        before = select(func.max(Membership.ends_on)).where(
            *live, Membership.ends_on < cancelled.starts_on
        )
        last_day: date | None = await self.session.scalar(before)
        after = (
            select(Membership)
            .where(*live, Membership.starts_on > cancelled.ends_on)
            .order_by(Membership.starts_on)
        )
        freed_until = cancelled.ends_on
        for later in (await self.session.scalars(after)).all():
            if later.starts_on != freed_until + ONE_DAY or later.starts_on <= manila_today():
                return
            freed_until = later.ends_on
            sold_on = later.created_at.astimezone(MANILA).date()
            start = max(sold_on, last_day + ONE_DAY) if last_day else sold_on
            self._move(later, start)
            last_day = later.ends_on

    def _move(self, membership: Membership, start: date) -> None:
        end = start + (membership.ends_on - membership.starts_on)
        changes = {
            "starts_on": {"before": membership.starts_on.isoformat(), "after": start.isoformat()},
            "ends_on": {"before": membership.ends_on.isoformat(), "after": end.isoformat()},
        }
        membership.starts_on, membership.ends_on = start, end
        self._record("membership.move", membership, changes)

    def _record(
        self, action: str, membership: Membership, changes: dict[str, dict[str, str | None]]
    ) -> None:
        entry = AuditEntry(
            action=action,
            target_type="memberships",
            target_id=membership.id,
            changes=changes,
        )
        record(self.session, entry)
