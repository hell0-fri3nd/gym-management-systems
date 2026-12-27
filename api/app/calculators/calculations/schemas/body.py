from typing import Annotated, Literal

from pydantic import BaseModel, ConfigDict, Field

CM_PER_INCH = 2.54
KG_PER_POUND = 0.45359237
INCHES_PER_FOOT = 12


class MetricBody(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    unit: Literal["metric"]
    height_cm: Annotated[float, Field(ge=100, le=250)]
    weight_kg: Annotated[float, Field(ge=20, le=300)]

    @property
    def centimeters(self) -> float:
        return self.height_cm

    @property
    def kilograms(self) -> float:
        return self.weight_kg


class ImperialBody(BaseModel):
    model_config = ConfigDict(extra="forbid", allow_inf_nan=False)

    unit: Literal["imperial"]
    feet: Annotated[int, Field(ge=3, le=8)]
    inches: Annotated[float, Field(ge=0, le=11.9)]
    weight_lb: Annotated[float, Field(ge=44, le=660)]

    @property
    def centimeters(self) -> float:
        return (self.feet * INCHES_PER_FOOT + self.inches) * CM_PER_INCH

    @property
    def kilograms(self) -> float:
        return self.weight_lb * KG_PER_POUND


Body = Annotated[MetricBody | ImperialBody, Field(discriminator="unit")]
