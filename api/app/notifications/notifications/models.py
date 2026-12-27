from datetime import datetime
from uuid import UUID

from sqlalchemy import (
    CheckConstraint,
    DateTime,
    Index,
    SmallInteger,
    String,
    Text,
    UniqueConstraint,
    text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class Notification(AuditBase):
    __tablename__ = "notifications"

    user_id: Mapped[UUID]
    kind: Mapped[str] = mapped_column(String(48))
    channel: Mapped[str] = mapped_column(Text)
    title: Mapped[str] = mapped_column(String(200))
    body: Mapped[str] = mapped_column(Text)
    status: Mapped[str] = mapped_column(Text, server_default="pending")
    failure_reason: Mapped[str | None] = mapped_column(Text)
    sent_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    read_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    dismissed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    membership_id: Mapped[UUID | None]
    reminder_offset_days: Mapped[int | None] = mapped_column(SmallInteger)

    __table_args__ = (
        UniqueConstraint("membership_id", "reminder_offset_days", "channel"),
        CheckConstraint("channel in ('app', 'push', 'text', 'email')", name="channel"),
        CheckConstraint("status in ('pending', 'sent', 'failed')", name="status"),
        CheckConstraint(
            "(status = 'failed') = (failure_reason is not null)", name="failure_reason"
        ),
        CheckConstraint(
            "reminder_offset_days in (-7, -3, 0, 3) and membership_id is not null"
            " or reminder_offset_days is null",
            name="reminder_offset_days",
        ),
        Index(None, "user_id", "created_at"),
        Index(None, "kind", "created_at"),
        Index(
            "ix_notifications_created_at",
            "created_at",
            postgresql_where=text("status = 'pending'"),
        ),
        {"schema": "notifications"},
    )
