"""create identity tables

Revision ID: 2b7d9e4c1a63
Revises: 8c1f4e7a2b90
Create Date: 2026-12-27
"""

from collections.abc import Sequence

import sqlalchemy as sa

from alembic import op

revision: str = "2b7d9e4c1a63"
down_revision: str | Sequence[str] | None = "8c1f4e7a2b90"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


def _id_column() -> sa.Column:
    return sa.Column("id", sa.Uuid(), server_default=sa.text("gen_random_uuid()"), nullable=False)


def _audit_columns() -> list[sa.Column]:
    now = sa.text("now()")
    return [
        sa.Column("created_at", sa.DateTime(timezone=True), server_default=now, nullable=False),
        sa.Column("created_by", sa.Uuid(), nullable=False),
        sa.Column("updated_at", sa.DateTime(timezone=True), server_default=now, nullable=False),
        sa.Column("updated_by", sa.Uuid(), nullable=False),
    ]


def _create_users() -> None:
    op.create_table(
        "users",
        _id_column(),
        sa.Column("email", sa.String(320)),
        sa.Column("name", sa.String(200), nullable=False),
        sa.Column("contact_number", sa.String(11), nullable=False),
        sa.Column("password_hash", sa.Text()),
        sa.Column("password_changed_at", sa.DateTime(timezone=True)),
        sa.Column("pin_hash", sa.Text()),
        sa.Column("specialty", sa.String(100)),
        sa.Column("account_number", sa.String(16)),
        sa.Column("birth_date", sa.Date()),
        sa.Column("emergency_contact_name", sa.String(200)),
        sa.Column("emergency_contact_number", sa.String(11)),
        sa.Column("consented_at", sa.DateTime(timezone=True)),
        sa.Column("reminders_stopped_at", sa.DateTime(timezone=True)),
        sa.Column("is_active", sa.Boolean(), server_default=sa.true(), nullable=False),
        sa.Column("sessions_ended_at", sa.DateTime(timezone=True)),
        sa.Column("last_seen_at", sa.DateTime(timezone=True)),
        *_audit_columns(),
        sa.Column("deleted_at", sa.DateTime(timezone=True)),
        sa.Column("deleted_by", sa.Uuid()),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_users")),
        sa.UniqueConstraint("account_number", name=op.f("uq_users_account_number")),
        sa.CheckConstraint("email = lower(email)", name=op.f("ck_users_email")),
        sa.CheckConstraint("contact_number ~ '^[0-9]{11}$'", name=op.f("ck_users_contact_number")),
        sa.CheckConstraint(
            "account_number ~ '^GYM-[0-9]{5,}$'", name=op.f("ck_users_account_number")
        ),
        sa.CheckConstraint(
            "emergency_contact_number ~ '^[0-9]{11}$'",
            name=op.f("ck_users_emergency_contact_number"),
        ),
        sa.CheckConstraint(
            "num_nonnulls(account_number, birth_date, emergency_contact_name, "
            "emergency_contact_number, consented_at) in (0, 5)",
            name=op.f("ck_users_consented_at"),
        ),
        schema="identity",
    )
    for column in ("email", "contact_number"):
        op.create_index(
            op.f(f"uq_users_{column}"),
            "users",
            [column],
            unique=True,
            schema="identity",
            postgresql_where=sa.text("deleted_at is null"),
        )
    op.create_index(
        op.f("ix_users_name"),
        "users",
        ["name"],
        schema="identity",
        postgresql_using="gin",
        postgresql_ops={"name": "gin_trgm_ops"},
    )

    # Accounts are turned off, never deleted. No effect while the API connects as a superuser
    op.execute("REVOKE DELETE, TRUNCATE ON identity.users FROM CURRENT_USER")


def _create_roles() -> None:
    op.create_table(
        "roles",
        _id_column(),
        sa.Column("name", sa.String(32), nullable=False),
        *_audit_columns(),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_roles")),
        sa.UniqueConstraint("name", name=op.f("uq_roles_name")),
        sa.CheckConstraint(
            "name in ('admin', 'staff', 'coach', 'member')", name=op.f("ck_roles_name")
        ),
        schema="identity",
    )
    # The actor is the system id: nobody is signed in during a migration
    op.execute(
        """
        INSERT INTO identity.roles (name, created_by, updated_by)
        SELECT name, actor.id, actor.id
        FROM (VALUES ('admin'), ('staff'), ('coach'), ('member')) AS seed (name)
        CROSS JOIN (SELECT '00000000-0000-0000-0000-000000000001'::uuid AS id) AS actor
        """
    )


def _create_roles_users() -> None:
    op.create_table(
        "roles_users",
        _id_column(),
        sa.Column("role_id", sa.Uuid(), nullable=False),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_roles_users")),
        sa.ForeignKeyConstraint(
            ["role_id"],
            ["identity.roles.id"],
            name=op.f("fk_roles_users_roles"),
            ondelete="RESTRICT",
        ),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["identity.users.id"],
            name=op.f("fk_roles_users_users"),
            ondelete="CASCADE",
        ),
        sa.UniqueConstraint("role_id", "user_id", name=op.f("uq_roles_users_role_id_user_id")),
        schema="identity",
    )
    op.create_index(op.f("ix_roles_users_user_id"), "roles_users", ["user_id"], schema="identity")


def _create_body_measurements() -> None:
    op.create_table(
        "body_measurements",
        _id_column(),
        sa.Column("user_id", sa.Uuid(), nullable=False),
        sa.Column("height_cm", sa.Numeric(5, 2), nullable=False),
        sa.Column("weight_kg", sa.Numeric(5, 2), nullable=False),
        *_audit_columns(),
        sa.PrimaryKeyConstraint("id", name=op.f("pk_body_measurements")),
        sa.ForeignKeyConstraint(
            ["user_id"],
            ["identity.users.id"],
            name=op.f("fk_body_measurements_users"),
            ondelete="CASCADE",
        ),
        sa.UniqueConstraint("user_id", name=op.f("uq_body_measurements_user_id")),
        sa.CheckConstraint("height_cm > 0", name=op.f("ck_body_measurements_height_cm")),
        sa.CheckConstraint("weight_kg > 0", name=op.f("ck_body_measurements_weight_kg")),
        schema="identity",
    )


def upgrade() -> None:
    op.execute("CREATE EXTENSION IF NOT EXISTS pg_trgm")
    op.execute("CREATE SCHEMA identity")
    op.execute("CREATE SEQUENCE identity.users_account_number_seq")
    _create_users()
    _create_roles()
    _create_roles_users()
    _create_body_measurements()


def downgrade() -> None:
    op.drop_table("body_measurements", schema="identity")
    op.drop_table("roles_users", schema="identity")
    op.drop_table("roles", schema="identity")
    op.drop_table("users", schema="identity")
    op.execute("DROP SEQUENCE identity.users_account_number_seq")
    op.execute("DROP SCHEMA identity")
