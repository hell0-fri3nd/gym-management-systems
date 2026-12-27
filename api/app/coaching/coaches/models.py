from datetime import date, time
from uuid import UUID

from sqlalchemy import CheckConstraint, Index, SmallInteger
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class CoachAvailability(AuditBase):
    __tablename__ = "coach_availabilities"

    coach_user_id: Mapped[UUID]
    weekday: Mapped[int | None] = mapped_column(SmallInteger)
    available_date: Mapped[date | None]
    start_time: Mapped[time]
    end_time: Mapped[time]
    session_minutes: Mapped[int]

    __table_args__ = (
        CheckConstraint("weekday between 1 and 7", name="weekday"),
        CheckConstraint("num_nonnulls(weekday, available_date) = 1", name="weekday_available_date"),
        CheckConstraint("end_time > start_time", name="end_time"),
        CheckConstraint("session_minutes > 0", name="session_minutes"),
        Index(None, "coach_user_id", "weekday"),
        Index(None, "coach_user_id", "available_date"),
        {"schema": "coaching"},
    )
