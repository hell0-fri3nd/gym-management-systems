"""create the first admin

Revision ID: f3a9b6c2d851
Revises: d7c2a8e5f316
Create Date: 2026-12-27
"""

import logging
from collections.abc import Sequence

import sqlalchemy as sa
from alembic import context, op
from argon2 import PasswordHasher

from app.core.config import get_settings

revision: str = "f3a9b6c2d851"
down_revision: str | Sequence[str] | None = "d7c2a8e5f316"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None

logger = logging.getLogger("alembic.runtime.migration")

SYSTEM_ACTOR_ID = "00000000-0000-0000-0000-000000000001"
# The column is required. Nobody's number: the Admin sets their own in their account
PLACEHOLDER_CONTACT_NUMBER = "00000000000"

EMAIL_EXISTS = sa.text(
    "SELECT EXISTS (SELECT FROM identity.users WHERE email = :email AND deleted_at IS NULL)"
)

INSERT_ADMIN = sa.text(
    """
    WITH new_user AS (
        INSERT INTO identity.users (
            email, name, contact_number, password_hash, password_changed_at,
            created_by, updated_by
        )
        VALUES (
            :email, 'Admin', :contact_number, :password_hash, now(),
            CAST(:actor_id AS uuid), CAST(:actor_id AS uuid)
        )
        RETURNING id, name
    ), new_role AS (
        INSERT INTO identity.roles_users (role_id, user_id)
        SELECT roles.id, new_user.id
        FROM identity.roles CROSS JOIN new_user
        WHERE roles.name = 'admin'
    )
    INSERT INTO audit_events (
        action, outcome, severity, actor_type, target_type, target_id, target_label,
        changes, service, source, environment
    )
    SELECT
        'user.create', 'success', 'info', 'system', 'users', id, name,
        '{"roles": {"before": [], "after": ["admin"]}}'::jsonb,
        'gym-management-api', 'job', :environment
    FROM new_user
    """
)


def upgrade() -> None:
    # An SQL script would hold the password hash
    if context.is_offline_mode():
        return
    settings = get_settings()
    if settings.admin_email is None or settings.admin_password is None:
        logger.warning("No Admin created: ADMIN_EMAIL or ADMIN_PASSWORD is empty.")
        return
    email = settings.admin_email.lower()
    connection = op.get_bind()
    if connection.scalar(EMAIL_EXISTS, {"email": email}):
        logger.info("No Admin created: an account already has ADMIN_EMAIL.")
        return
    connection.execute(
        INSERT_ADMIN,
        {
            "email": email,
            "contact_number": PLACEHOLDER_CONTACT_NUMBER,
            "password_hash": PasswordHasher().hash(settings.admin_password.get_secret_value()),
            "actor_id": SYSTEM_ACTOR_ID,
            "environment": settings.environment.value,
        },
    )


# Accounts are turned off, never deleted
def downgrade() -> None:
    pass
