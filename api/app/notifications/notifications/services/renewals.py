from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import select

from app.billing.memberships import MembershipDirectory, MembershipSummary
from app.core.database import SessionDep

from ..models import Notification
from ..reminder_hours import RENEWAL_REMINDER
from ..schemas import RenewalNoticeRead


class RenewalNotices:
    """The renewal notice a member sees until they renew or close it."""

    def __init__(
        self, session: SessionDep, memberships: Annotated[MembershipDirectory, Depends()]
    ) -> None:
        self.session = session
        self.memberships = memberships

    async def is_waiting_for_renewal(self, membership: MembershipSummary) -> bool:
        """Say whether the member has no later membership yet."""
        unrenewed = await self.memberships.list_ending_on(membership.ends_on)
        return any(other.id == membership.id for other in unrenewed)

    async def find_open(self, user_id: UUID) -> RenewalNoticeRead | None:
        """Return the member's latest notice, or None when closed, renewed or cancelled."""
        statement = (
            select(Notification)
            .where(
                Notification.user_id == user_id,
                Notification.channel == "app",
                Notification.kind == RENEWAL_REMINDER,
            )
            .order_by(Notification.created_at.desc())
            .limit(1)
        )
        notification = await self.session.scalar(statement)
        if notification is None or notification.dismissed_at or not notification.membership_id:
            return None
        membership = await self.memberships.get(notification.membership_id)
        if membership is None or not await self.is_waiting_for_renewal(membership):
            return None
        return RenewalNoticeRead(
            notification_id=notification.id,
            package_name=membership.package_name,
            ends_on=membership.ends_on,
            state=membership.state,
        )
