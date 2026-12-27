from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, Field, SecretStr

from app.identity.users import CurrentPassword, InputModel, NewPassword, PinCode

# An email or a contact number. Another shape is a wrong sign-in, not an invalid request
Identifier = Annotated[str, Field(min_length=1, max_length=320)]


class SignInCreate(InputModel):
    identifier: Identifier
    password: CurrentPassword


class RefreshCreate(InputModel):
    """Any text is accepted: what is not a token is refused like an ended one, not as a 422."""

    refresh_token: SecretStr


class PinRefreshCreate(RefreshCreate):
    pin: PinCode


class PasswordLinkCreate(InputModel):
    identifier: Identifier


class PasswordCreate(InputModel):
    """`token` is the part of the link after `#token=`."""

    token: Annotated[SecretStr, Field(min_length=1, max_length=200)]
    password: NewPassword


class SignedInRead(BaseModel):
    id: UUID
    email: str | None
    name: str
    roles: list[str]
