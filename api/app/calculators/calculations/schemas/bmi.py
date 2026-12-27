from enum import StrEnum

from pydantic import BaseModel, ConfigDict

from ._shared import EstimateRead
from .body import Body


class BmiCategory(StrEnum):
    UNDERWEIGHT = "underweight"
    NORMAL = "normal"
    OVERWEIGHT = "overweight"
    OBESE = "obese"


class BmiRequest(BaseModel):
    model_config = ConfigDict(extra="forbid")

    body: Body


class BmiRead(EstimateRead):
    bmi: float
    category: BmiCategory
