from typing import Any

from app.core.clock import utc_now

from .notices import Notice, NotificationChannel

# Phone alerts carry no name, amount, health detail or status
PHONE_ALERT_TITLE = "You have a new reminder"


def build_row(notice: Notice, channel: NotificationChannel) -> dict[str, Any]:
    """Return the values of one `notifications` row. A phone alert loses its text here."""
    is_app = channel is NotificationChannel.APP
    is_push = channel is NotificationChannel.PUSH
    return {
        "user_id": notice.user_id,
        "kind": notice.kind,
        "channel": channel.value,
        "title": PHONE_ALERT_TITLE if is_push else notice.title,
        "body": "" if is_push else notice.body,
        "status": "sent" if is_app else "pending",
        "sent_at": utc_now() if is_app else None,
        "membership_id": notice.membership_id,
        "reminder_offset_days": notice.reminder_offset_days,
    }
