from datetime import date, datetime
from uuid import UUID

from sqlalchemy import CheckConstraint, DateTime, Index, String, Text, text, true
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class User(AuditBase):
    __tablename__ = "users"

    email: Mapped[str | None] = mapped_column(String(320))
    name: Mapped[str] = mapped_column(String(200))
    contact_number: Mapped[str] = mapped_column(String(11))
    password_hash: Mapped[str | None] = mapped_column(Text)
    password_changed_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    pin_hash: Mapped[str | None] = mapped_column(Text)
    specialty: Mapped[str | None] = mapped_column(String(100))
    account_number: Mapped[str | None] = mapped_column(String(16), unique=True)
    birth_date: Mapped[date | None]
    emergency_contact_name: Mapped[str | None] = mapped_column(String(200))
    emergency_contact_number: Mapped[str | None] = mapped_column(String(11))
    consented_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    reminders_stopped_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    is_active: Mapped[bool] = mapped_column(server_default=true())
    sessions_ended_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    last_seen_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    deleted_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))
    deleted_by: Mapped[UUID | None]

    __table_args__ = (
        CheckConstraint("email = lower(email)", name="email"),
        CheckConstraint("contact_number ~ '^[0-9]{11}$'", name="contact_number"),
        CheckConstraint("account_number ~ '^GYM-[0-9]{5,}$'", name="account_number"),
        CheckConstraint(
            "emergency_contact_number ~ '^[0-9]{11}$'", name="emergency_contact_number"
        ),
        CheckConstraint(
            "num_nonnulls(account_number, birth_date, emergency_contact_name, "
            "emergency_contact_number, consented_at) in (0, 5)",
            name="consented_at",
        ),
        Index("uq_users_email", "email", unique=True, postgresql_where=text("deleted_at is null")),
        Index(
            "uq_users_contact_number",
            "contact_number",
            unique=True,
            postgresql_where=text("deleted_at is null"),
        ),
        Index(
            "ix_users_name",
            "name",
            postgresql_using="gin",
            postgresql_ops={"name": "gin_trgm_ops"},
        ),
        {"schema": "identity"},
    )
