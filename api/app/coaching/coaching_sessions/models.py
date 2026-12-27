from datetime import datetime
from uuid import UUID

from sqlalchemy import CheckConstraint, DateTime, Index, String, Text, text
from sqlalchemy.dialects.postgresql import ExcludeConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class CoachingSession(AuditBase):
    __tablename__ = "coaching_sessions"

    coaching_pack_id: Mapped[UUID]
    coach_user_id: Mapped[UUID]
    starts_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    ends_at: Mapped[datetime] = mapped_column(DateTime(timezone=True))
    type: Mapped[str] = mapped_column(String(50))
    status: Mapped[str] = mapped_column(Text, server_default="scheduled")
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    is_returned: Mapped[bool | None]

    __table_args__ = (
        CheckConstraint("ends_at > starts_at", name="ends_at"),
        CheckConstraint("status in ('scheduled', 'done', 'missed', 'cancelled')", name="status"),
        CheckConstraint("(status = 'cancelled') = (cancelled_at is not null)", name="cancelled_at"),
        CheckConstraint("(status = 'cancelled') = (is_returned is not null)", name="is_returned"),
        ExcludeConstraint(
            ("coach_user_id", "="),
            (text("tstzrange(starts_at, ends_at)"), "&&"),
            name="ex_coaching_sessions_coach_user_id_starts_at_ends_at",
            using="gist",
            where=text("status <> 'cancelled'"),
        ),
        Index(None, "coach_user_id", "starts_at"),
        Index(None, "coaching_pack_id", "starts_at"),
        Index(
            "ix_coaching_sessions_starts_at",
            "starts_at",
            postgresql_where=text("status = 'scheduled'"),
        ),
        {"schema": "coaching"},
    )
