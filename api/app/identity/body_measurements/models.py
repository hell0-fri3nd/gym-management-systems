from decimal import Decimal
from uuid import UUID

from sqlalchemy import CheckConstraint, ForeignKey, Numeric
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class BodyMeasurement(AuditBase):
    __tablename__ = "body_measurements"

    user_id: Mapped[UUID] = mapped_column(
        ForeignKey("identity.users.id", ondelete="CASCADE"), unique=True
    )
    height_cm: Mapped[Decimal] = mapped_column(Numeric(5, 2))
    weight_kg: Mapped[Decimal] = mapped_column(Numeric(5, 2))

    __table_args__ = (
        CheckConstraint("height_cm > 0", name="height_cm"),
        CheckConstraint("weight_kg > 0", name="weight_kg"),
        {"schema": "identity"},
    )
