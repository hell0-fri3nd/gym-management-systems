from datetime import date
from typing import Annotated

from fastapi import Depends

from app.billing.memberships import MembershipDirectory
from app.identity.users import UserDirectory
from app.notifications.push_subscriptions import PushSubscriptionDirectory

from ._shared import ReminderTarget


class ReminderAudience:
    """Finds the members whose membership ends on a day and who still want reminders."""

    def __init__(
        self,
        memberships: Annotated[MembershipDirectory, Depends()],
        users: Annotated[UserDirectory, Depends()],
        phones: Annotated[PushSubscriptionDirectory, Depends()],
    ) -> None:
        self.memberships = memberships
        self.users = users
        self.phones = phones

    async def find(self, ends_on: date, offset_days: int) -> list[ReminderTarget]:
        """Return who to remind. Renewed, stopped and turned-off members are left out."""
        memberships = await self.memberships.list_ending_on(ends_on)
        member_ids = {membership.member_user_id for membership in memberships}
        if not member_ids:
            return []
        members = await self.users.get_many(member_ids)
        with_phone = await self.phones.filter_with_phone(member_ids)
        return [
            ReminderTarget(
                member=member,
                membership=membership,
                has_phone=member.id in with_phone,
                offset_days=offset_days,
            )
            for membership in memberships
            if (member := members.get(membership.member_user_id)) is not None
            and member.is_active
            and member.reminders_stopped_at is None
        ]
