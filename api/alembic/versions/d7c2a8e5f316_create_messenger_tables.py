"""create messenger tables

Revision ID: d7c2a8e5f316
Revises: b1e6f7a3d940
Create Date: 2026-12-27
"""

from collections.abc import Sequence
from typing import Any

import sqlalchemy as sa

from alembic import op

revision: str = "d7c2a8e5f316"
down_revision: str | Sequence[str] | None = "b1e6f7a3d940"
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


def _create_messenger_connections() -> None:
    op.create_table(
        "messenger_connections",
        _id_column(),
        sa.Column("page_id", sa.String(64), nullable=False),
        sa.Column("page_name", sa.String(200), nullable=False),
        sa.Column("token_reference", sa.Text()),
        sa.Column("is_enabled", sa.Boolean(), server_default=sa.text("false"), nullable=False),
        sa.Column(
            "can_answer_opening_hours", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "can_answer_prices", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "can_answer_how_busy", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "can_answer_coaching_times",
            sa.Boolean(),
            server_default=sa.text("true"),
            nullable=False,
        ),
        sa.Column(
            "can_answer_sign_up", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "is_handover_on_request", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "is_handover_on_doubt", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column(
            "is_handover_on_sensitive", sa.Boolean(), server_default=sa.text("true"), nullable=False
        ),
        sa.Column("answer_schedule", sa.Text(), server_default="always", nullable=False),
        sa.Column("first_message", sa.Text(), nullable=False),
        sa.Column("last_tested_at", sa.DateTime(timezone=True)),
        *_audit_columns(),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_messenger_connections")),
        schema="messenger",
    )
    op.create_index(
        op.f("uq_messenger_connections_singleton"),
        "messenger_connections",
        [sa.text("(true)")],
        unique=True,
        schema="messenger",
    )


def _create_messenger_conversations() -> None:
    op.create_table(
        "messenger_conversations",
        _id_column(),
        sa.Column("messenger_connection_id", sa.Uuid(), nullable=False),
        sa.Column("sender_id", sa.String(64), nullable=False),
        sa.Column("first_name", sa.String(100), nullable=False),
        sa.Column("topic", sa.String(100)),
        sa.Column("status", sa.Text(), server_default="bot", nullable=False),
        sa.Column("last_message_at", sa.DateTime(timezone=True), nullable=False),
        *_audit_columns(),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_messenger_conversations")),
        sa.ForeignKeyConstraint(
            ["messenger_connection_id"],
            ["messenger.messenger_connections.id"],
            name=op.f("fk_messenger_conversations_messenger_connections"),
            ondelete="RESTRICT",
        ),
        sa.CheckConstraint(
            "status in ('bot', 'waiting_for_staff', 'staff_replied')",
            name=op.f("ck_messenger_conversations_status"),
        ),
        schema="messenger",
    )
    op.create_index(
        op.f("ix_messenger_conversations_connection_id_last_message_at"),
        "messenger_conversations",
        ["messenger_connection_id", "last_message_at"],
        schema="messenger",
    )
    op.create_index(
        op.f("ix_messenger_conversations_sender_id_last_message_at"),
        "messenger_conversations",
        ["sender_id", "last_message_at"],
        schema="messenger",
    )


def upgrade() -> None:
    op.execute("CREATE SCHEMA messenger")
    _create_messenger_connections()
    _create_messenger_conversations()


def downgrade() -> None:
    op.drop_table("messenger_conversations", schema="messenger")
    op.drop_table("messenger_connections", schema="messenger")
    op.execute("DROP SCHEMA messenger")
