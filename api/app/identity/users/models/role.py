from sqlalchemy import CheckConstraint, String
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class Role(AuditBase):
    __tablename__ = "roles"

    name: Mapped[str] = mapped_column(String(32), unique=True)

    __table_args__ = (
        CheckConstraint("name in ('admin', 'staff', 'coach', 'member')", name="name"),
        {"schema": "identity"},
    )
