from datetime import datetime
from typing import Annotated
from uuid import UUID

from pydantic import AfterValidator, BaseModel, Field

from app.core.pagination import PageParams
from app.core.security import Role

from .fields import (
    ContactNumber,
    EmailAddress,
    InputModel,
    NewPassword,
    PersonName,
    Specialty,
)


def _refuse_member(roles: frozenset[Role]) -> frozenset[Role]:
    if Role.MEMBER in roles:
        raise ValueError("Register a member to give the member role.")
    return roles


AccountRoles = Annotated[frozenset[Role], AfterValidator(_refuse_member)]


class AccountRead(BaseModel):
    id: UUID
    name: str
    contact_number: str
    email: str | None
    roles: list[str]
    specialty: str | None
    account_number: str | None
    is_active: bool
    has_password: bool
    has_pin: bool
    last_seen_at: datetime | None
    created_at: datetime


class AccountCreated(AccountRead):
    is_password_link_sent: bool


class AccountCreate(InputModel):
    name: PersonName
    contact_number: ContactNumber
    email: EmailAddress | None = None
    roles: Annotated[AccountRoles, Field(min_length=1)]
    specialty: Specialty | None = None


class AccountUpdate(InputModel):
    """Only the fields sent are changed. `roles` never lists `member`: a member stays one."""

    name: PersonName = Field(default=None)
    contact_number: ContactNumber = Field(default=None)
    email: EmailAddress | None = None
    roles: AccountRoles = Field(default=None)
    specialty: Specialty | None = None
    is_active: bool = Field(default=None)


class AccountListParams(PageParams):
    """Sorts by `name`, `created_at` or `last_seen_at`."""

    search: Annotated[str, Field(max_length=200)] | None = None
    role: list[Role] = []
    is_active: bool | None = None


class NewAdmin(InputModel):
    """The first Admin, from the command line. No endpoint takes it."""

    name: PersonName
    contact_number: ContactNumber
    email: EmailAddress | None = None
    password: NewPassword
