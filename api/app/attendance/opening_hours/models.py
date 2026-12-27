from datetime import date, time

from sqlalchemy import CheckConstraint, SmallInteger
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class OpeningHour(AuditBase):
    __tablename__ = "opening_hours"

    weekday: Mapped[int | None] = mapped_column(SmallInteger, unique=True)
    holiday_date: Mapped[date | None] = mapped_column(unique=True)
    opening_time: Mapped[time | None]
    closing_time: Mapped[time | None]

    __table_args__ = (
        CheckConstraint("weekday between 1 and 7", name="weekday"),
        CheckConstraint("num_nonnulls(weekday, holiday_date) = 1", name="weekday_holiday_date"),
        CheckConstraint(
            "num_nonnulls(opening_time, closing_time) in (0, 2)"
            " and (closing_time is null or closing_time > opening_time)",
            name="closing_time",
        ),
        {"schema": "attendance"},
    )
