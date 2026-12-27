from uuid import UUID

from pydantic import BaseModel, Field

from .fields import (
    ContactNumber,
    CurrentPassword,
    EmailAddress,
    InputModel,
    NewPassword,
    PersonName,
    PinCode,
)


class ProfileRead(BaseModel):
    id: UUID
    name: str
    contact_number: str
    email: str | None
    roles: list[str]
    specialty: str | None
    account_number: str | None
    has_pin: bool


class ProfileUpdate(InputModel):
    """Only the fields sent are changed. Null is accepted for `email` alone."""

    name: PersonName = Field(default=None)
    contact_number: ContactNumber = Field(default=None)
    email: EmailAddress | None = None


class PasswordChange(InputModel):
    current_password: CurrentPassword
    new_password: NewPassword


class PinChange(InputModel):
    """`password` may be left out only while the account has no PIN."""

    new_pin: PinCode
    password: CurrentPassword | None = None
