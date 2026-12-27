"""create attendance tables

Revision ID: 6c3f2b9e7d18
Revises: 4e8a1f6d3c25
Create Date: 2026-12-27
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "6c3f2b9e7d18"
down_revision: str | Sequence[str] | None = "4e8a1f6d3c25"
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
    op.execute("CREATE SCHEMA attendance")
    _create_guests()
    _create_opening_hours()


def _create_guests() -> None:
    op.create_table(
        "guests",
        sa.Column("id", sa.Uuid(), server_default=sa.text("gen_random_uuid()"), nullable=False),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("contact_number", sa.String(11), nullable=False),
        sa.Column("email", sa.String(320)),
        sa.Column("consented_at", sa.DateTime(timezone=True), nullable=False),
        sa.Column("member_user_id", sa.Uuid()),
        *_audit_columns(),
        sa.CheckConstraint("contact_number ~ '^[0-9]{11}$'", name=op.f("ck_guests_contact_number")),
        sa.CheckConstraint("email = lower(email)", name=op.f("ck_guests_email")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_guests")),
        sa.UniqueConstraint("contact_number", name=op.f("uq_guests_contact_number")),
        schema="attendance",
    )
    op.create_index(
        op.f("ix_guests_member_user_id"), "guests", ["member_user_id"], schema="attendance"
    )

    # Never hard deleted. This has no effect while the API connects as a superuser
    op.execute("REVOKE DELETE, TRUNCATE ON attendance.guests FROM CURRENT_USER")


def _create_opening_hours() -> None:
    op.create_table(
        "opening_hours",
        sa.Column("id", sa.Uuid(), server_default=sa.text("gen_random_uuid()"), nullable=False),
        sa.Column("weekday", sa.SmallInteger()),
        sa.Column("holiday_date", sa.Date()),
        sa.Column("opening_time", sa.Time()),
        sa.Column("closing_time", sa.Time()),
        *_audit_columns(),
        sa.CheckConstraint("weekday between 1 and 7", name=op.f("ck_opening_hours_weekday")),
        sa.CheckConstraint(
            "num_nonnulls(weekday, holiday_date) = 1",
            name=op.f("ck_opening_hours_weekday_holiday_date"),
        ),
        sa.CheckConstraint(
            "num_nonnulls(opening_time, closing_time) in (0, 2)"
            " and (closing_time is null or closing_time > opening_time)",
            name=op.f("ck_opening_hours_closing_time"),
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_opening_hours")),
        sa.UniqueConstraint("weekday", name=op.f("uq_opening_hours_weekday")),
        sa.UniqueConstraint("holiday_date", name=op.f("uq_opening_hours_holiday_date")),
        schema="attendance",
    )


def downgrade() -> None:
    op.drop_table("opening_hours", schema="attendance")
    op.drop_table("guests", schema="attendance")
    op.execute("DROP SCHEMA attendance")
