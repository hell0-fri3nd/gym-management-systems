from datetime import date, datetime
from uuid import UUID

from sqlalchemy import CheckConstraint, DateTime, ForeignKey, Index, text
from sqlalchemy.dialects.postgresql import ExcludeConstraint
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class Membership(AuditBase):
    __tablename__ = "memberships"

    member_user_id: Mapped[UUID]
    package_id: Mapped[UUID] = mapped_column(
        ForeignKey("billing.packages.id", ondelete="RESTRICT"), index=True
    )
    payment_id: Mapped[UUID] = mapped_column(
        ForeignKey("billing.payments.id", ondelete="RESTRICT"), unique=True
    )
    starts_on: Mapped[date]
    ends_on: Mapped[date]
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    __table_args__ = (
        CheckConstraint("ends_on >= starts_on", name="ends_on"),
        # Checked at commit: cancelling a payment moves the later memberships earlier
        ExcludeConstraint(
            ("member_user_id", "="),
            (text("daterange(starts_on, ends_on, '[]')"), "&&"),
            name="ex_memberships_member_user_id_starts_on_ends_on",
            using="gist",
            where=text("cancelled_at is null"),
            deferrable=True,
            initially="DEFERRED",
        ),
        Index(None, "member_user_id", "ends_on"),
        Index(
            "ix_memberships_ends_on", "ends_on", postgresql_where=text("cancelled_at is null")
        ),
        {"schema": "billing"},
    )
