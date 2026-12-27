"""create billing tables

Revision ID: 4e8a1f6d3c25
Revises: 2b7d9e4c1a63
Create Date: 2026-12-27
"""

from collections.abc import Sequence

import sqlalchemy as sa
from sqlalchemy.dialects import postgresql

from alembic import op

revision: str = "4e8a1f6d3c25"
down_revision: str | Sequence[str] | None = "2b7d9e4c1a63"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

PAYMENT_INDEXED_COLUMNS = (
    ["created_at"],
    ["member_user_id", "created_at"],
    ["guest_id", "created_at"],
    ["package_id", "created_at"],
    ["received_by_user_id", "created_at"],
)


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS btree_gist")
    op.execute("CREATE SCHEMA billing")
    _create_packages()
    _create_payments()
    _create_memberships()
    _create_coaching_packs()

    # Never deleted. This has no effect while the API connects as a superuser
    op.execute("REVOKE DELETE, TRUNCATE ON billing.payments FROM CURRENT_USER")
    op.execute("REVOKE DELETE, TRUNCATE ON billing.memberships FROM CURRENT_USER")


def downgrade() -> None:
    op.drop_table("coaching_packs", schema="billing")
    op.drop_table("memberships", schema="billing")
    op.drop_table("payments", schema="billing")
    op.drop_table("packages", schema="billing")
    op.execute("DROP SCHEMA billing")


def _id_column() -> sa.Column:
    return sa.Column(
        "id", sa.Uuid(), server_default=sa.text("gen_random_uuid()"), nullable=False
    )


def _audit_columns() -> list[sa.Column]:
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


def _create_packages() -> None:
    op.create_table(
        "packages",
        _id_column(),
        sa.Column("name", sa.String(100), nullable=False),
        sa.Column("kind", sa.Text(), nullable=False),
        sa.Column("length", sa.Integer(), nullable=False),
        sa.Column("price", sa.Numeric(19, 4), nullable=False),
        sa.Column("currency", sa.CHAR(3), server_default="PHP", nullable=False),
        sa.Column("is_on_sale", sa.Boolean(), server_default=sa.text("false"), nullable=False),
        *_audit_columns(),
        sa.CheckConstraint(
            "kind in ('day_pass', 'membership', 'coaching')", name=op.f("ck_packages_kind")
        ),
        sa.CheckConstraint(
            "length > 0 and (kind <> 'day_pass' or length = 1)",
            name=op.f("ck_packages_length"),
        ),
        sa.CheckConstraint("price >= 0", name=op.f("ck_packages_price")),
        sa.CheckConstraint("currency = 'PHP'", name=op.f("ck_packages_currency")),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_packages")),
        sa.UniqueConstraint("name", name=op.f("uq_packages_name")),
        schema="billing",
    )


def _create_payments() -> None:
    op.create_table(
        "payments",
        _id_column(),
        sa.Column("member_user_id", sa.Uuid()),
        sa.Column("guest_id", sa.Uuid()),
        sa.Column("package_id", sa.Uuid(), nullable=False),
        sa.Column("item_name", sa.String(150), nullable=False),
        sa.Column("amount", sa.Numeric(19, 4), nullable=False),
        sa.Column("currency", sa.CHAR(3), server_default="PHP", nullable=False),
        sa.Column("method", sa.Text(), nullable=False),
        sa.Column("received_by_user_id", sa.Uuid(), nullable=False),
        sa.Column("cancelled_at", sa.DateTime(timezone=True)),
        sa.Column("cancelled_by_user_id", sa.Uuid()),
        sa.Column("cancel_reason", sa.Text()),
        *_audit_columns(),
        sa.CheckConstraint(
            "num_nonnulls(member_user_id, guest_id) = 1",
            name=op.f("ck_payments_member_user_id_guest_id"),
        ),
        sa.CheckConstraint("amount >= 0", name=op.f("ck_payments_amount")),
        sa.CheckConstraint("currency = 'PHP'", name=op.f("ck_payments_currency")),
        sa.CheckConstraint("method in ('cash', 'gcash')", name=op.f("ck_payments_method")),
        sa.CheckConstraint(
            "num_nonnulls(cancelled_at, cancelled_by_user_id, cancel_reason) in (0, 3)",
            name=op.f("ck_payments_cancelled_at"),
        ),
        sa.ForeignKeyConstraint(
            ["package_id"],
            ["billing.packages.id"],
            name=op.f("fk_payments_packages"),
            ondelete="RESTRICT",
        ),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_payments")),
        schema="billing",
    )
    for columns in PAYMENT_INDEXED_COLUMNS:
        op.create_index(
            op.f(f"ix_payments_{'_'.join(columns)}"), "payments", columns, schema="billing"
        )


def _create_memberships() -> None:
    op.create_table(
        "memberships",
        _id_column(),
        sa.Column("member_user_id", sa.Uuid(), nullable=False),
        sa.Column("package_id", sa.Uuid(), nullable=False),
        sa.Column("payment_id", sa.Uuid(), nullable=False),
        sa.Column("starts_on", sa.Date(), nullable=False),
        sa.Column("ends_on", sa.Date(), nullable=False),
        sa.Column("cancelled_at", sa.DateTime(timezone=True)),
        *_audit_columns(),
        sa.CheckConstraint("ends_on >= starts_on", name=op.f("ck_memberships_ends_on")),
        postgresql.ExcludeConstraint(
            ("member_user_id", "="),
            (sa.text("daterange(starts_on, ends_on, '[]')"), "&&"),
            name=op.f("ex_memberships_member_user_id_starts_on_ends_on"),
            using="gist",
            where=sa.text("cancelled_at is null"),
            deferrable=True,
            initially="DEFERRED",
        ),
        *_package_and_payment_keys("memberships"),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_memberships")),
        sa.UniqueConstraint("payment_id", name=op.f("uq_memberships_payment_id")),
        schema="billing",
    )
    op.create_index(
        op.f("ix_memberships_member_user_id_ends_on"),
        "memberships",
        ["member_user_id", "ends_on"],
        schema="billing",
    )
    op.create_index(
        op.f("ix_memberships_ends_on"),
        "memberships",
        ["ends_on"],
        schema="billing",
        postgresql_where=sa.text("cancelled_at is null"),
    )
    op.create_index(
        op.f("ix_memberships_package_id"), "memberships", ["package_id"], schema="billing"
    )


def _create_coaching_packs() -> None:
    op.create_table(
        "coaching_packs",
        _id_column(),
        sa.Column("member_user_id", sa.Uuid(), nullable=False),
        sa.Column("package_id", sa.Uuid(), nullable=False),
        sa.Column("payment_id", sa.Uuid(), nullable=False),
        sa.Column("coach_user_id", sa.Uuid(), nullable=False),
        sa.Column("session_count", sa.Integer(), nullable=False),
        *_audit_columns(),
        sa.CheckConstraint("session_count > 0", name=op.f("ck_coaching_packs_session_count")),
        *_package_and_payment_keys("coaching_packs"),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_coaching_packs")),
        sa.UniqueConstraint("payment_id", name=op.f("uq_coaching_packs_payment_id")),
        schema="billing",
    )
    for column in ("member_user_id", "coach_user_id", "package_id"):
        op.create_index(
            op.f(f"ix_coaching_packs_{column}"), "coaching_packs", [column], schema="billing"
        )


def _package_and_payment_keys(table: str) -> list[sa.ForeignKeyConstraint]:
    return [
        sa.ForeignKeyConstraint(
            [column],
            [f"billing.{target}.id"],
            name=op.f(f"fk_{table}_{target}"),
            ondelete="RESTRICT",
        )
        for column, target in (("package_id", "packages"), ("payment_id", "payments"))
    ]
