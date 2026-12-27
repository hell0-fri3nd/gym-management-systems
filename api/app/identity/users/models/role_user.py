from uuid import UUID

from sqlalchemy import ForeignKey, Index, UniqueConstraint, func
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import Base


class RoleUser(Base):
    __tablename__ = "roles_users"

    id: Mapped[UUID] = mapped_column(primary_key=True, server_default=func.gen_random_uuid())
    role_id: Mapped[UUID] = mapped_column(ForeignKey("identity.roles.id", ondelete="RESTRICT"))
    user_id: Mapped[UUID] = mapped_column(ForeignKey("identity.users.id", ondelete="CASCADE"))

    __table_args__ = (
        UniqueConstraint("role_id", "user_id"),
        Index(None, "user_id"),
        {"schema": "identity"},
    )
