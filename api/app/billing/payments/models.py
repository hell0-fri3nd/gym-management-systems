from datetime import datetime
from decimal import Decimal
from uuid import UUID

from sqlalchemy import (
    CHAR,
    CheckConstraint,
    DateTime,
    ForeignKey,
    Index,
    Numeric,
    String,
    Text,
)
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class Payment(AuditBase):
    __tablename__ = "payments"

    member_user_id: Mapped[UUID | None]
    guest_id: Mapped[UUID | None]
    package_id: Mapped[UUID] = mapped_column(
        ForeignKey("billing.packages.id", ondelete="RESTRICT")
    )
    item_name: Mapped[str] = mapped_column(String(150))
    amount: Mapped[Decimal] = mapped_column(Numeric(19, 4))
    currency: Mapped[str] = mapped_column(CHAR(3), server_default="PHP")
    method: Mapped[str] = mapped_column(Text)
    received_by_user_id: Mapped[UUID]
    cancelled_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    cancelled_by_user_id: Mapped[UUID | None]
    cancel_reason: Mapped[str | None] = mapped_column(Text)

    __table_args__ = (
        CheckConstraint(
            "num_nonnulls(member_user_id, guest_id) = 1", name="member_user_id_guest_id"
        ),
        CheckConstraint("amount >= 0", name="amount"),
        CheckConstraint("currency = 'PHP'", name="currency"),
        CheckConstraint("method in ('cash', 'gcash')", name="method"),
        CheckConstraint(
            "num_nonnulls(cancelled_at, cancelled_by_user_id, cancel_reason) in (0, 3)",
            name="cancelled_at",
        ),
        Index(None, "created_at"),
        Index(None, "member_user_id", "created_at"),
        Index(None, "guest_id", "created_at"),
        Index(None, "package_id", "created_at"),
        Index(None, "received_by_user_id", "created_at"),
        {"schema": "billing"},
    )
