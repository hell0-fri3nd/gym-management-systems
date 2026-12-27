from dataclasses import dataclass
from datetime import date

from app.billing.memberships import MembershipSummary
from app.identity.users import UserSummary
from app.notifications.notifications import RENEWAL_REMINDER, Notice, NotificationChannel
from app.notifications.reminder_settings import ReminderSettingValues, fill_message, format_day

HOW_TO_RENEW = "Renew at the front desk with cash or GCash."


@dataclass(frozen=True, slots=True, kw_only=True)
class ReminderTarget:
    """Who to remind. `offset_days` is None when Staff send it by hand."""

    member: UserSummary
    membership: MembershipSummary
    has_phone: bool
    offset_days: int | None = None


def build_notices(
    target: ReminderTarget, settings: ReminderSettingValues, day: date
) -> list[Notice]:
    """Return the notices for the ticked channels this member can be reached by."""
    membership = target.membership
    verb = "ended" if membership.ends_on < day else "ends"
    title = f"Your membership {verb} on {format_day(membership.ends_on)}"
    message = fill_message(
        settings.message,
        name=target.member.name,
        package_name=membership.package_name,
        ends_on=membership.ends_on,
    )
    bodies = {
        _app_channels(target, settings): f"{membership.package_name}. {HOW_TO_RENEW}",
        _sent_channels(target, settings): message,
    }
    return [
        Notice(
            user_id=target.member.id,
            kind=RENEWAL_REMINDER,
            title=title,
            body=body,
            channels=channels,
            membership_id=membership.id,
            reminder_offset_days=target.offset_days,
        )
        for channels, body in bodies.items()
        if channels
    ]


def _app_channels(target: ReminderTarget, settings: ReminderSettingValues) -> frozenset[str]:
    if not settings.is_app_enabled:
        return frozenset()
    channels = {NotificationChannel.APP}
    return frozenset(channels | {NotificationChannel.PUSH} if target.has_phone else channels)


def _sent_channels(target: ReminderTarget, settings: ReminderSettingValues) -> frozenset[str]:
    is_ticked = {
        NotificationChannel.TEXT: settings.is_text_enabled,
        NotificationChannel.EMAIL: settings.is_email_enabled and target.member.email is not None,
    }
    return frozenset(channel for channel, is_on in is_ticked.items() if is_on)
