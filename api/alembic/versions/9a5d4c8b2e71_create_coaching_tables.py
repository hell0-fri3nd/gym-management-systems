"""create coaching tables

Revision ID: 9a5d4c8b2e71
Revises: 6c3f2b9e7d18
Create Date: 2026-12-27
"""

from collections.abc import Sequence

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision: str = "9a5d4c8b2e71"
down_revision: str | Sequence[str] | None = "6c3f2b9e7d18"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _audit_columns() -> list[sa.Column]:
    now = sa.text("now()")
    return [
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=now, nullable=False),
        sa.Column("created_by", sa.Uuid(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=now, nullable=False),
        sa.Column("updated_by", sa.Uuid(), nullable=False),
    ]


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS btree_gist")
    op.execute("CREATE SCHEMA coaching")
    _create_coach_availabilities()
    _create_coaching_sessions()


def _create_coach_availabilities() -> None:
    op.create_table(
        "coach_availabilities",
        sa.Column("id", sa.Uuid(), server_default=sa.text("gen_random_uuid()"), nullable=False),
        sa.Column("coach_user_id", sa.Uuid(), nullable=False),
        sa.Column("weekday", sa.SmallInteger()),
        sa.Column("available_date", sa.Date()),
        sa.Column("start_time", sa.Time(), nullable=False),
        sa.Column("end_time", sa.Time(), nullable=False),
        sa.Column("session_minutes", sa.Integer(), nullable=False),
        *_audit_columns(),
        sa.CheckConstraint("weekday between 1 and 7", name=op.f("ck_coach_availabilities_weekday")),
        sa.CheckConstraint(
            "num_nonnulls(weekday, available_date) = 1",
            name=op.f("ck_coach_availabilities_weekday_available_date"),
        ),
        sa.CheckConstraint("end_time > start_time", name=op.f("ck_coach_availabilities_end_time")),
        sa.CheckConstraint(
            "session_minutes > 0", name=op.f("ck_coach_availabilities_session_minutes")
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_coach_availabilities")),
        schema="coaching",
    )
    for column in ("weekday", "available_date"):
        op.create_index(
            op.f(f"ix_coach_availabilities_coach_user_id_{column}"),
            "coach_availabilities",
            ["coach_user_id", column],
            schema="coaching",
        )


def _create_coaching_sessions() -> None:
    op.create_table(
        "coaching_sessions",
        sa.Column("id", sa.Uuid(), server_default=sa.text("gen_random_uuid()"), nullable=False),
        sa.Column("coaching_pack_id", sa.Uuid(), nullable=False),
        sa.Column("coach_user_id", sa.Uuid(), nullable=False),
        sa.Column("starts_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("ends_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("type", sa.String(50), nullable=False),
        sa.Column("status", sa.Text(), server_default="scheduled", nullable=False),
        sa.Column("cancelled_at", sa.DateTime(timezone=True)),
        sa.Column("is_returned", sa.Boolean()),
        *_audit_columns(),
        sa.CheckConstraint("ends_at > starts_at", name=op.f("ck_coaching_sessions_ends_at")),
        sa.CheckConstraint(
            "status in ('scheduled', 'done', 'missed', 'cancelled')",
            name=op.f("ck_coaching_sessions_status"),
        ),
        sa.CheckConstraint(
            "(status = 'cancelled') = (cancelled_at is not null)",
            name=op.f("ck_coaching_sessions_cancelled_at"),
        ),
        sa.CheckConstraint(
            "(status = 'cancelled') = (is_returned is not null)",
            name=op.f("ck_coaching_sessions_is_returned"),
        ),
        postgresql.ExcludeConstraint(
            ("coach_user_id", "="),
            (sa.text("tstzrange(starts_at, ends_at)"), "&&"),
            name=op.f("ex_coaching_sessions_coach_user_id_starts_at_ends_at"),
            using="gist",
            where=sa.text("status <> 'cancelled'"),
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_coaching_sessions")),
        schema="coaching",
    )
    for column in ("coach_user_id", "coaching_pack_id"):
        op.create_index(
            op.f(f"ix_coaching_sessions_{column}_starts_at"),
            "coaching_sessions",
            [column, "starts_at"],
            schema="coaching",
        )
    op.create_index(
        op.f("ix_coaching_sessions_starts_at"),
        "coaching_sessions",
        ["starts_at"],
        schema="coaching",
        postgresql_where=sa.text("status = 'scheduled'"),
    )


def downgrade() -> None:
    op.drop_table("coaching_sessions", schema="coaching")
    op.drop_table("coach_availabilities", schema="coaching")
    op.execute("DROP SCHEMA coaching")
