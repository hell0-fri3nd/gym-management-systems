from pydantic import BaseModel, ConfigDict


class ReminderDeliveryRead(BaseModel):
    """One channel's result. `failure_reason` says why it was not sent."""

    model_config = ConfigDict(from_attributes=True)

    channel: str
    is_sent: bool
    failure_reason: str | None


class ReminderResultRead(BaseModel):
    deliveries: list[ReminderDeliveryRead]
