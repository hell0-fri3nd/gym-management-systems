from datetime import date, datetime
from decimal import Decimal
from typing import Annotated, Literal
from uuid import UUID

from pydantic import AfterValidator, BaseModel, Field

from app.billing.memberships import MembershipState
from app.billing.sales import PaymentMethod
from app.core.clock import manila_today
from app.core.pagination import PageParams
from app.identity.users import ContactNumber, EmailAddress, InputModel, PersonName


def _require_past(day: date) -> date:
    if not date(1900, 1, 1) <= day < manila_today():
        raise ValueError("Enter a date before today.")
    return day


BirthDate = Annotated[date, AfterValidator(_require_past)]


class MemberCreate(InputModel):
    """The three steps in one: details, package and payment."""

    name: PersonName
    contact_number: ContactNumber
    email: EmailAddress
    birth_date: BirthDate
    emergency_contact_name: PersonName
    emergency_contact_number: ContactNumber
    has_consented: Literal[True]
    package_id: UUID
    payment_method: PaymentMethod
    starts_on: date | None = None


class MemberUpdate(InputModel):
    """Only the fields sent are changed. None of them can be emptied."""

    name: PersonName = Field(default=None)
    contact_number: ContactNumber = Field(default=None)
    email: EmailAddress = Field(default=None)
    birth_date: BirthDate = Field(default=None)
    emergency_contact_name: PersonName = Field(default=None)
    emergency_contact_number: ContactNumber = Field(default=None)


class CurrentMembershipRead(BaseModel):
    id: UUID
    package_id: UUID
    package_name: str
    starts_on: date
    ends_on: date
    status: MembershipState


class MemberListItem(BaseModel):
    id: UUID
    account_number: str
    name: str
    contact_number: str
    email: str | None
    is_active: bool
    created_at: datetime
    membership: CurrentMembershipRead | None


class MemberRead(MemberListItem):
    birth_date: date
    emergency_contact_name: str
    emergency_contact_number: str
    consented_at: datetime


class MemberRegistered(BaseModel):
    id: UUID
    account_number: str
    name: str
    membership_id: UUID
    membership_ends_on: date
    payment_id: UUID
    amount: Decimal
    currency: str
    is_password_link_sent: bool


class MemberListParams(PageParams):
    """Sorts by `name`, `created_at` or `account_number`."""

    search: Annotated[str, Field(max_length=200)] | None = None
    status: MembershipState | None = None
