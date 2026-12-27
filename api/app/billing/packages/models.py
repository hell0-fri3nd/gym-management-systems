from decimal import Decimal

from sqlalchemy import CHAR, CheckConstraint, Numeric, String, Text, text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class Package(AuditBase):
    __tablename__ = "packages"

    name: Mapped[str] = mapped_column(String(100), unique=True)
    kind: Mapped[str] = mapped_column(Text)
    length: Mapped[int]
    price: Mapped[Decimal] = mapped_column(Numeric(19, 4))
    currency: Mapped[str] = mapped_column(CHAR(3), server_default="PHP")
    is_on_sale: Mapped[bool] = mapped_column(server_default=text("false"))

    __table_args__ = (
        CheckConstraint("kind in ('day_pass', 'membership', 'coaching')", name="kind"),
        CheckConstraint("length > 0 and (kind <> 'day_pass' or length = 1)", name="length"),
        CheckConstraint("price >= 0", name="price"),
        CheckConstraint("currency = 'PHP'", name="currency"),
        {"schema": "billing"},
    )
