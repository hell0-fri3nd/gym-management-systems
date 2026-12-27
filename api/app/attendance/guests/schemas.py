from typing import Annotated, Literal

from pydantic import (
    AfterValidator,
    BaseModel,
    ConfigDict,
    EmailStr,
    Field,
    StringConstraints,
)

ContactNumber = Annotated[str, StringConstraints(strip_whitespace=True, pattern=r"^[0-9]{11}$")]
FullName = Annotated[str, StringConstraints(strip_whitespace=True, min_length=1, max_length=200)]
LowercaseEmail = Annotated[EmailStr, AfterValidator(str.lower), Field(max_length=320)]


class GuestCreate(BaseModel):
    """A guest's details, typed by the guest or by Staff. Refused without consent."""

    model_config = ConfigDict(extra="forbid")

    email: LowercaseEmail
    name: FullName
    contact_number: ContactNumber | None = None
    has_consented: Literal[True]
