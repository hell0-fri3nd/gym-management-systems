from datetime import date, datetime
from decimal import Decimal
from typing import Annotated, Literal, Self
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, model_validator

from app.billing.payments import PaymentMethod
from app.core.pagination import PageParams

type StartDate = Annotated[date, Field(ge=date(2000, 1, 1), le=date(2200, 1, 1))]


class MembershipSaleCreate(BaseModel):
    """Without `starts_on`: today, or the day after the current membership ends."""

    model_config = ConfigDict(extra="forbid")

    package_id: UUID
    method: PaymentMethod
    starts_on: StartDate | None = None


class CoachingPackSaleCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    package_id: UUID
    method: PaymentMethod
    coach_user_id: UUID


class PaymentCreate(BaseModel):
    """Any sale. `starts_on` is for a membership, `coach_user_id` for a coaching pack."""

    model_config = ConfigDict(extra="forbid")

    package_id: UUID
    method: PaymentMethod
    member_user_id: UUID | None = None
    guest_id: UUID | None = None
    starts_on: StartDate | None = None
    coach_user_id: UUID | None = None

    @model_validator(mode="after")
    def require_one_person(self) -> Self:
        if (self.member_user_id is None) == (self.guest_id is None):
            raise ValueError("Send either member_user_id or guest_id")
        return self


class SaleRead(BaseModel):
    """`membership_id` and `ends_on`, or `coaching_pack_id`, say what the payment bought."""

    model_config = ConfigDict(from_attributes=True)

    payment_id: UUID
    amount: Decimal
    currency: str
    membership_id: UUID | None
    ends_on: date | None
    coaching_pack_id: UUID | None


class MemberPackListParams(PageParams):
    sort: Literal["created_at", "-created_at"] = "-created_at"


class MemberPackRead(BaseModel):
    id: UUID
    coach_user_id: UUID
    coach_name: str | None
    package_name: str
    session_count: int
    sessions_left: int
    is_cancelled: bool
    created_at: datetime
