from datetime import date, datetime, time
from typing import Any
from uuid import UUID

from sqlalchemy import CHAR, Computed, DateTime, Index, MetaData, String, Text, func
from sqlalchemy.dialects.postgresql import INET, JSONB
from sqlalchemy.orm import DeclarativeBase, Mapped, mapped_column

from app.core.context import current_actor_id

NAMING_CONVENTION = {
    "pk": "pk_%(table_name)s",
    "fk": "fk_%(table_name)s_%(referred_table_name)s",
    "uq": "uq_%(table_name)s_%(column_0_N_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "ix": "ix_%(table_name)s_%(column_0_N_name)s",
}


class Base(DeclarativeBase):
    metadata = MetaData(naming_convention=NAMING_CONVENTION)


class AuditBase(Base):
    """The id and audit columns. The signed-in user fills `created_by` and `updated_by`."""

    __abstract__ = True

    id: Mapped[UUID] = mapped_column(primary_key=True, server_default=func.gen_random_uuid())
    created_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    created_by: Mapped[UUID] = mapped_column(default=current_actor_id)
    updated_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now(), onupdate=func.now()
    )
    updated_by: Mapped[UUID] = mapped_column(default=current_actor_id, onupdate=current_actor_id)


class AuditEvent(Base):
    __tablename__ = "audit_events"

    id: Mapped[UUID] = mapped_column(primary_key=True, server_default=func.gen_random_uuid())
    occurred_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    recorded_at: Mapped[datetime] = mapped_column(
        DateTime(timezone=True), server_default=func.now()
    )
    occurred_date: Mapped[date | None] = mapped_column(
        Computed("(occurred_at AT TIME ZONE 'UTC')::date")
    )
    occurred_time: Mapped[time | None] = mapped_column(
        Computed("(occurred_at AT TIME ZONE 'UTC')::time")
    )
    action: Mapped[str] = mapped_column(String(48))
    outcome: Mapped[str] = mapped_column(String(16))
    severity: Mapped[str] = mapped_column(String(16))
    reason: Mapped[str | None] = mapped_column(Text)
    actor_type: Mapped[str] = mapped_column(String(16))
    actor_id: Mapped[UUID | None]
    actor_email: Mapped[str | None] = mapped_column(String(320))
    actor_role: Mapped[str | None] = mapped_column(String(32))
    session_hash: Mapped[str | None] = mapped_column(CHAR(64))
    target_type: Mapped[str | None] = mapped_column(String(48))
    target_id: Mapped[UUID | None]
    target_label: Mapped[str | None] = mapped_column(Text)
    changes: Mapped[dict[str, Any] | None] = mapped_column(JSONB(none_as_null=True))
    source_ip: Mapped[str | None] = mapped_column(INET)
    geo_country: Mapped[str | None] = mapped_column(String(64))
    geo_city: Mapped[str | None] = mapped_column(String(128))
    user_agent: Mapped[str | None] = mapped_column(Text)
    request_id: Mapped[UUID | None]
    http_method: Mapped[str | None] = mapped_column(String(8))
    http_path: Mapped[str | None] = mapped_column(Text)
    http_status: Mapped[int | None]
    page_path: Mapped[str | None] = mapped_column(Text)
    service: Mapped[str] = mapped_column(String(32))
    source: Mapped[str | None] = mapped_column(String(16))
    version: Mapped[str | None] = mapped_column(String(32))
    environment: Mapped[str | None] = mapped_column(String(16))

    __table_args__ = (
        Index(None, "occurred_at"),
        Index(None, "occurred_date"),
        Index(None, "request_id"),
        Index(None, "action", "occurred_at"),
        Index(None, "actor_id", "occurred_at"),
        Index(None, "target_type", "target_id", "occurred_at"),
    )
