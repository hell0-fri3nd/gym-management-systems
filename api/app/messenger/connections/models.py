from datetime import datetime

from sqlalchemy import DateTime, Index, String, Text, text
from sqlalchemy.orm import Mapped, mapped_column

from app.core.models import AuditBase


class MessengerConnection(AuditBase):
    __tablename__ = "messenger_connections"

    page_id: Mapped[str] = mapped_column(String(64))
    page_name: Mapped[str] = mapped_column(String(200))
    token_reference: Mapped[str | None] = mapped_column(Text)
    is_enabled: Mapped[bool] = mapped_column(server_default=text("false"))
    can_answer_opening_hours: Mapped[bool] = mapped_column(server_default=text("true"))
    can_answer_prices: Mapped[bool] = mapped_column(server_default=text("true"))
    can_answer_how_busy: Mapped[bool] = mapped_column(server_default=text("true"))
    can_answer_coaching_times: Mapped[bool] = mapped_column(server_default=text("true"))
    can_answer_sign_up: Mapped[bool] = mapped_column(server_default=text("true"))
    is_handover_on_request: Mapped[bool] = mapped_column(server_default=text("true"))
    is_handover_on_doubt: Mapped[bool] = mapped_column(server_default=text("true"))
    is_handover_on_sensitive: Mapped[bool] = mapped_column(server_default=text("true"))
    answer_schedule: Mapped[str] = mapped_column(Text, server_default="always")
    first_message: Mapped[str] = mapped_column(Text)
    last_tested_at: Mapped[datetime | None] = mapped_column(DateTime(timezone=True))

    __table_args__ = (
        Index("uq_messenger_connections_singleton", text("(true)"), unique=True),
        {"schema": "messenger"},
    )

    @property
    def is_connected(self) -> bool:
        return self.token_reference is not None
