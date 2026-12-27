from datetime import date, datetime
from decimal import Decimal
from typing import Annotated, Literal
from uuid import UUID

from pydantic import BaseModel, ConfigDict, Field, SecretStr, StringConstraints

from app.core.pagination import PageParams

from .values import PaymentMethod


class PaymentListParams(PageParams):
    """`day` is a day at the gym. `person_id` is a member's or a guest's id."""

    sort: Literal["created_at", "-created_at"] = "-created_at"
    day: Annotated[date, Field(ge=date(2000, 1, 1), le=date(2200, 1, 1))] | None = None
    person_id: UUID | None = None
    method: PaymentMethod | None = None


class PaymentCancel(BaseModel):
    """`password` is an Admin's: their own, or typed by them on a Staff member's screen."""

    model_config = ConfigDict(extra="forbid")

    reason: Annotated[
        str, StringConstraints(strip_whitespace=True, min_length=1, max_length=500)
    ]
    password: Annotated[SecretStr, Field(min_length=1, max_length=1024)]


class PaymentRead(BaseModel):
    """`created_at` is when it was paid. A name is empty when that record no longer exists."""

    id: UUID
    member_user_id: UUID | None
    guest_id: UUID | None
    person_name: str | None
    package_id: UUID
    item_name: str
    amount: Decimal
    currency: str
    method: PaymentMethod
    received_by_user_id: UUID
    received_by_name: str | None
    created_at: datetime
    cancelled_at: datetime | None
    cancelled_by_name: str | None
    cancel_reason: str | None
