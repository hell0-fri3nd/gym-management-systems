"""create notifications tables

Revision ID: b1e6f7a3d940
Revises: 9a5d4c8b2e71
Create Date: 2026-12-27
"""

from collections.abc import Sequence
from typing import Any

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision: str = "b1e6f7a3d940"
down_revision: str | Sequence[str] | None = "9a5d4c8b2e71"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _id_column() -> sa.Column[Any]:
    return sa.Column("id", sa.Uuid(), server_default=sa.text("gen_random_uuid()"), nullable=False)


def _audit_columns() -> list[sa.Column[Any]]:
    return [
        sa.Column(
            "created_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("created_by", sa.Uuid(), nullable=False),
        sa.Column(
            "updated_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column("updated_by", sa.Uuid(), nullable=False),
    ]


def _create_reminder_settings() -> None:
    op.create_table(
        "reminder_settings",
        _id_column(),
        sa.Column("is_enabled", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column(
            "is_7_days_before_enabled", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "is_3_days_before_enabled", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "is_end_day_enabled", sa.Boolean(), server_default=sa.text("false"), nullable=False
        ),
        sa.Column(
            "is_3_days_after_enabled", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column("is_app_enabled", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("is_text_enabled", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("is_email_enabled", sa.Boolean(), server_default=sa.text("true"), nullable=False),
        sa.Column("send_time", sa.Time(), server_default="10:00", nullable=False),
        sa.Column("message", sa.Text(), nullable=False),
        *_audit_columns(),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_reminder_settings")),
        sa.CheckConstraint(
            "send_time between '08:00' and '20:00'", name=op.f("ck_reminder_settings_send_time")
        ),
        schema="notifications",
    )
    op.create_index(
        op.f("uq_reminder_settings_singleton"),
        "reminder_settings",
        [sa.text("(true)")],
        unique=True,
        schema="notifications",
    )


def _create_notifications() -> None:
    op.create_table(
        "notifications",
        _id_column(),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("kind", sa.String(48), nullable=False),
        sa.Column("channel", sa.Text(), nullable=False),
        sa.Column("title", sa.String(200), nullable=False),
        sa.Column("body", sa.Text(), nullable=False),
        sa.Column("status", sa.Text(), server_default="pending", nullable=False),
        sa.Column("failure_reason", sa.Text()),
        sa.Column("sent_at", sa.DateTime(timezone=True)),
        sa.Column("read_at", sa.DateTime(timezone=True)),
        sa.Column("dismissed_at", sa.DateTime(timezone=True)),
        sa.Column("membership_id", sa.Uuid()),
        sa.Column("reminder_offset_days", sa.SmallInteger()),
        *_audit_columns(),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_notifications")),
        sa.UniqueConstraint(
            "membership_id",
            "reminder_offset_days",
            "channel",
            name=op.f("uq_notifications_membership_id_reminder_offset_days_channel"),
        ),
        sa.CheckConstraint(
            "channel in ('app', 'push', 'text', 'email')", name=op.f("ck_notifications_channel")
        ),
        sa.CheckConstraint(
            "status in ('pending', 'sent', 'failed')", name=op.f("ck_notifications_status")
        ),
        sa.CheckConstraint(
            "(status = 'failed') = (failure_reason is not null)",
            name=op.f("ck_notifications_failure_reason"),
        ),
        sa.CheckConstraint(
            "reminder_offset_days in (-7, -3, 0, 3) and membership_id is not null"
            " or reminder_offset_days is null",
            name=op.f("ck_notifications_reminder_offset_days"),
        ),
        schema="notifications",
    )
    op.create_index(
        op.f("ix_notifications_user_id_created_at"),
        "notifications",
        ["user_id", "created_at"],
        schema="notifications",
    )
    op.create_index(
        op.f("ix_notifications_kind_created_at"),
        "notifications",
        ["kind", "created_at"],
        schema="notifications",
    )
    op.create_index(
        op.f("ix_notifications_created_at"),
        "notifications",
        ["created_at"],
        schema="notifications",
        postgresql_where=sa.text("status = 'pending'"),
    )


def _create_push_subscriptions() -> None:
    op.create_table(
        "push_subscriptions",
        _id_column(),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("endpoint", sa.Text(), nullable=False),
        sa.Column("keys", postgresql.JSONB(), nullable=False),
        *_audit_columns(),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_push_subscriptions")),
        sa.UniqueConstraint("endpoint", name=op.f("uq_push_subscriptions_endpoint")),
        schema="notifications",
    )
    op.create_index(
        op.f("ix_push_subscriptions_user_id"),
        "push_subscriptions",
        ["user_id"],
        schema="notifications",
    )


def upgrade() -> None:
    op.execute("CREATE SCHEMA notifications")
    _create_reminder_settings()
    _create_notifications()
    _create_push_subscriptions()


def downgrade() -> None:
    op.drop_table("push_subscriptions", schema="notifications")
    op.drop_table("notifications", schema="notifications")
    op.drop_table("reminder_settings", schema="notifications")
    op.execute("DROP SCHEMA notifications")
