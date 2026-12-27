from datetime import datetime
from decimal import Decimal
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field

Measure = Annotated[Decimal, Field(gt=0, max_digits=5, decimal_places=2)]


class BodyMeasurementWrite(BaseModel):
    """Always metric. Sent only when the person ticks the box."""

    model_config = ConfigDict(extra="forbid")

    height_cm: Measure
    weight_kg: Measure


class BodyMeasurementRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    height_cm: Decimal
    weight_kg: Decimal
    updated_at: datetime
