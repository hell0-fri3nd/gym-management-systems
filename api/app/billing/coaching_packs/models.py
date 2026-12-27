from uuid import UUID

from sqlalchemy import CheckConstraint, ForeignKey
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class CoachingPack(AuditBase):
    __tablename__ = "coaching_packs"

    member_user_id: Mapped[UUID] = mapped_column(index=True)
    package_id: Mapped[UUID] = mapped_column(
        ForeignKey("billing.packages.id", ondelete="RESTRICT"), index=True
    )
    payment_id: Mapped[UUID] = mapped_column(
        ForeignKey("billing.payments.id", ondelete="RESTRICT"), unique=True
    )
    coach_user_id: Mapped[UUID] = mapped_column(index=True)
    session_count: Mapped[int]

    __table_args__ = (
        CheckConstraint("session_count > 0", name="session_count"),
        {"schema": "billing"},
    )
