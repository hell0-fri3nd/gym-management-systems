import re
from typing import Annotated

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    SecretStr,
    StringConstraints,
)

MIN_PASSWORD_LENGTH = 12
MAX_PASSWORD_LENGTH = 128


class InputModel(BaseModel):
    """Base of every request body here: unknown fields are refused."""

    model_config = ConfigDict(extra="forbid")


def _require_six_digits(pin: SecretStr) -> SecretStr:
    if not re.fullmatch(r"[0-9]{6}", pin.get_secret_value()):
        raise ValueError("Enter all 6 digits.")
    return pin


PersonName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)
]
Specialty = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)]
ContactNumber = Annotated[str, StringConstraints(pattern=r"^[0-9]{11}$")]
EmailAddress = Annotated[EmailStr, AfterValidator(str.lower)]
NewPassword = Annotated[
    SecretStr, Field(min_length=MIN_PASSWORD_LENGTH, max_length=MAX_PASSWORD_LENGTH)
]
CurrentPassword = Annotated[SecretStr, Field(min_length=1, max_length=MAX_PASSWORD_LENGTH)]
PinCode = Annotated[SecretStr, AfterValidator(_require_six_digits)]
