from datetime import time

from sqlalchemy import CheckConstraint, Index, Text, text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class ReminderSetting(AuditBase):
    __tablename__ = "reminder_settings"

    is_enabled: Mapped[bool] = mapped_column(server_default=text("true"))
    is_7_days_before_enabled: Mapped[bool] = mapped_column(server_default=text("true"))
    is_3_days_before_enabled: Mapped[bool] = mapped_column(server_default=text("true"))
    is_end_day_enabled: Mapped[bool] = mapped_column(server_default=text("false"))
    is_3_days_after_enabled: Mapped[bool] = mapped_column(server_default=text("true"))
    is_app_enabled: Mapped[bool] = mapped_column(server_default=text("true"))
    is_text_enabled: Mapped[bool] = mapped_column(server_default=text("true"))
    is_email_enabled: Mapped[bool] = mapped_column(server_default=text("true"))
    send_time: Mapped[time] = mapped_column(server_default="10:00")
    message: Mapped[str] = mapped_column(Text)

    __table_args__ = (
        CheckConstraint("send_time between '08:00' and '20:00'", name="send_time"),
        Index("uq_reminder_settings_singleton", text("(true)"), unique=True),
        {"schema": "notifications"},
    )
