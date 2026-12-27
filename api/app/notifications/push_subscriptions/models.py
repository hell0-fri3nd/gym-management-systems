from typing import Any
from uuid import UUID

from sqlalchemy import Index, Text
from sqlalchemy.dialects.postgresql import JSONB
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class PushSubscription(AuditBase):
    __tablename__ = "push_subscriptions"

    user_id: Mapped[UUID]
    endpoint: Mapped[str] = mapped_column(Text, unique=True)
    keys: Mapped[dict[str, Any]] = mapped_column(JSONB)

    __table_args__ = (Index(None, "user_id"), {"schema": "notifications"})
