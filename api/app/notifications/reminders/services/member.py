from typing import Annotated, Never
from uuid import UUID

from fastapi import Depends

from app.billing.memberships import MembershipDirectory
from app.core.audit import AuditEntry, Outcome, record_alone
from app.core.exceptions import ConflictError, NotFoundError
from app.core.security import Role
from app.identity.users import UserDirectory
from app.notifications.notifications import RenewalNoticesDep
from app.notifications.push_subscriptions import PushSubscriptionDirectory

from ._shared import ReminderTarget

REMIND_ACTION = "member.remind"


class RemindableMember:
    """Checks that one member may be reminded now, and says why when not."""

    def __init__(
        self,
        users: Annotated[UserDirectory, Depends()],
        memberships: Annotated[MembershipDirectory, Depends()],
        renewals: RenewalNoticesDep,
        phones: Annotated[PushSubscriptionDirectory, Depends()],
    ) -> None:
        self.users = users
        self.memberships = memberships
        self.renewals = renewals
        self.phones = phones

    async def find(self, member_id: UUID) -> ReminderTarget:
        """Return the member to remind. Raises `NotFoundError` or `ConflictError`."""
        member = await self.users.get(member_id)
        if member is None or Role.MEMBER not in member.roles:
            raise NotFoundError("member_not_found", "Member not found.")
        if not member.is_active:
            await refuse(member_id, "account_turned_off", "This member's account is turned off.")
        if member.reminders_stopped_at is not None:
            await refuse(member_id, "reminders_stopped", "This member stopped reminders.")
        membership = (await self.memberships.current_for([member_id])).get(member_id)
        if membership is None:
            await refuse(member_id, "no_membership", "This member has no membership to renew.")
        if not await self.renewals.is_waiting_for_renewal(membership):
            await refuse(member_id, "already_renewed", "This member has already renewed.")
        has_phone = member_id in await self.phones.filter_with_phone([member_id])
        return ReminderTarget(member=member, membership=membership, has_phone=has_phone)


async def refuse(member_id: UUID, code: str, message: str) -> Never:
    """Record why no reminder was sent, then raise it as a `ConflictError`."""
    entry = AuditEntry(
        action=REMIND_ACTION,
        outcome=Outcome.FAILURE,
        reason=code,
        target_type="users",
        target_id=member_id,
    )
    await record_alone(entry)
    raise ConflictError(code, message)
