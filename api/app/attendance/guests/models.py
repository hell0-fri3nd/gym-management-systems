from datetime import datetime
from uuid import UUID

from sqlalchemy import CheckConstraint, DateTime, Index, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class Guest(AuditBase):
    __tablename__ = "guests"

    name: Mapped[str] = mapped_column(String(200))
    email: Mapped[str] = mapped_column(String(320), unique=True)
    contact_number: Mapped[str | None] = mapped_column(String(11), unique=True)
    consented_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    member_user_id: Mapped[UUID | None]

    __table_args__ = (
        CheckConstraint("contact_number ~ '^[0-9]{11}$'", name="contact_number"),
        CheckConstraint("email = lower(email)", name="email"),
        Index(None, "member_user_id"),
        {"schema": "attendance"},
    )
