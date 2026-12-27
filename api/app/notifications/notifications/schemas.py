from datetime import date, datetime
from uuid import UUID

from pydantic import BaseModel, ConfigDict

from app.core.pagination import Page


class NotificationRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    kind: str
    title: str
    body: str
    created_at: datetime
    read_at: datetime | None


class RenewalNoticeRead(BaseModel):
    """The notice on the member's home screen. Dismiss it by `notification_id`."""

    notification_id: UUID
    package_name: str
    ends_on: date
    state: str


class NotificationPage(Page[NotificationRead]):
    unread_count: int
    renewal_notice: RenewalNoticeRead | None


class NotificationsMarked(BaseModel):
    marked_count: int
