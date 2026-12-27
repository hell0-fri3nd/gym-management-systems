"""create audit_events

Revision ID: 8c1f4e7a2b90
Revises:
Create Date: 2026-12-27
"""

from collections.abc import Sequence

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision: str = "8c1f4e7a2b90"
down_revision: str | Sequence[str] | None = None
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

INDEXED_COLUMNS = (
    ["occurred_at"],
    ["occurred_date"],
    ["request_id"],
    ["action", "occurred_at"],
    ["actor_id", "occurred_at"],
    ["target_type", "target_id", "occurred_at"],
)


def upgrade() -> None:
    op.create_table(
        "audit_events",
        sa.Column("id", sa.Uuid(), server_default=sa.text("gen_random_uuid()"), nullable=False),
        sa.Column(
            "occurred_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "recorded_at",
            sa.DateTime(timezone=True),
            server_default=sa.text("now()"),
            nullable=False,
        ),
        sa.Column(
            "occurred_date",
            sa.Date(),
            sa.Computed("(occurred_at AT TIME ZONE 'UTC')::date", persisted=True),
        ),
        sa.Column(
            "occurred_time",
            sa.Time(),
            sa.Computed("(occurred_at AT TIME ZONE 'UTC')::time", persisted=True),
        ),
        sa.Column("action", sa.String(48), nullable=False),
        sa.Column("outcome", sa.String(16), nullable=False),
        sa.Column("severity", sa.String(16), nullable=False),
        sa.Column("reason", sa.Text()),
        sa.Column("actor_type", sa.String(16), nullable=False),
        sa.Column("actor_id", sa.Uuid()),
        sa.Column("actor_email", sa.String(320)),
        sa.Column("actor_role", sa.String(32)),
        sa.Column("session_hash", sa.CHAR(64)),
        sa.Column("target_type", sa.String(48)),
        sa.Column("target_id", sa.Uuid()),
        sa.Column("target_label", sa.Text()),
        sa.Column("changes", postgresql.JSONB(none_as_null=True)),
        sa.Column("source_ip", postgresql.INET()),
        sa.Column("geo_country", sa.String(64)),
        sa.Column("geo_city", sa.String(128)),
        sa.Column("user_agent", sa.Text()),
        sa.Column("request_id", sa.Uuid()),
        sa.Column("http_method", sa.String(8)),
        sa.Column("http_path", sa.Text()),
        sa.Column("http_status", sa.Integer()),
        sa.Column("page_path", sa.Text()),
        sa.Column("service", sa.String(32), nullable=False),
        sa.Column("source", sa.String(16)),
        sa.Column("version", sa.String(32)),
        sa.Column("environment", sa.String(16)),
        sa.PrimaryKeyConstraint("id", name="pk_audit_events"),
    )
    for columns in INDEXED_COLUMNS:
        op.create_index(f"ix_audit_events_{'_'.join(columns)}", "audit_events", columns)

    # Append only. This has no effect while the API connects as a superuser
    op.execute("REVOKE UPDATE, DELETE, TRUNCATE ON audit_events FROM CURRENT_USER")


def downgrade() -> None:
    op.drop_table("audit_events")
