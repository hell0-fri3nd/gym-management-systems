from enum import StrEnum
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field

from ._shared import EstimateRead
from .body import Body


class Sex(StrEnum):
    FEMALE = "female"
    MALE = "male"


class Activity(StrEnum):
    SEDENTARY = "sedentary"
    LIGHT = "light"
    MODERATE = "moderate"
    VERY = "very"
    EXTRA = "extra"


class TdeeRequest(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    body: Body
    sex: Sex
    age: Annotated[int, Field(ge=15, le=100)]
    body_fat_percent: Annotated[float, Field(ge=3, le=60)] | None = None
    activity: Activity


class TdeeRead(EstimateRead):
    """Calories a day. `tdee_without_body_fat` equals `tdee` when no body fat was given."""

    bmr: int
    tdee: int
    tdee_without_body_fat: int
    lose_weight: int
    gain_weight: int
