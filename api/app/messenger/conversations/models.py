from datetime import datetime
from uuid import UUID

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, String, Text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class MessengerConversation(AuditBase):
    __tablename__ = "messenger_conversations"

    messenger_connection_id: Mapped[UUID] = mapped_column(
        ForeignKey("messenger.messenger_connections.id", ondelete="RESTRICT")
    )
    sender_id: Mapped[str] = mapped_column(String(64))
    first_name: Mapped[str] = mapped_column(String(100))
    topic: Mapped[str | None] = mapped_column(String(100))
    status: Mapped[str] = mapped_column(Text, server_default="bot")
    last_message_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))

    __table_args__ = (
        CheckConstraint("status in ('bot', 'waiting_for_staff', 'staff_replied')", name="status"),
        # The generated name is 66 bytes; PostgreSQL allows 63
        Index(
            "ix_messenger_conversations_connection_id_last_message_at",
            "messenger_connection_id",
            "last_message_at",
        ),
        Index(None, "sender_id", "last_message_at"),
        {"schema": "messenger"},
    )
