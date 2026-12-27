"""identify guests by email

Revision ID: a4d8e2c7b615
Revises: f3a9b6c2d851
Create Date: 2026-12-27
"""

from collections.abc import Sequence

import sqlalchemy as sa
from alembic import op

revision: str = "a4d8e2c7b615"
down_revision: str | Sequence[str] | None = "f3a9b6c2d851"
branch_labels: str | Sequence[str] | None = None
depends_on: str | Sequence[str] | None = None


# Stops, changing nothing, when a guest has no email or two share one: a person must fix those
def upgrade() -> None:
    op.alter_column(
        "guests", "email", existing_type=sa.String(320), nullable=False, schema="attendance"
    )
    op.create_unique_constraint(op.f("uq_guests_email"), "guests", ["email"], schema="attendance")
    op.alter_column(
        "guests", "contact_number", existing_type=sa.String(11), nullable=True, schema="attendance"
    )


def downgrade() -> None:
    op.alter_column(
        "guests", "contact_number", existing_type=sa.String(11), nullable=False, schema="attendance"
    )
    op.drop_constraint(op.f("uq_guests_email"), "guests", schema="attendance", type_="unique")
    op.alter_column(
        "guests", "email", existing_type=sa.String(320), nullable=True, schema="attendance"
    )
