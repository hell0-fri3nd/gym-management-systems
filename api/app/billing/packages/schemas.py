from decimal import Decimal
from typing import Annotated, Any, Literal
from uuid import UUID

from pydantic import (
    BaseModel,
    ConfigDict,
    Field,
    SecretStr,
    StringConstraints,
    field_validator,
)

from app.core.pagination import PageParams

from .values import PackageKind

type PackageName = Annotated[
    str, StringConstraints(strip_whitespace=True, min_length=1, max_length=100)
]
type PackageLength = Annotated[int, Field(gt=0, le=3650)]
type PackagePrice = Annotated[Decimal, Field(ge=0, max_digits=12, decimal_places=2)]
type AdminPassword = Annotated[SecretStr, Field(min_length=1, max_length=1024)]


class PackageCreate(BaseModel):
    model_config = ConfigDict(extra="forbid")

    name: PackageName
    kind: PackageKind
    length: PackageLength
    price: PackagePrice
    is_on_sale: bool = False
    password: AdminPassword


class PackageUpdate(BaseModel):
    """Only the fields sent are changed."""

    model_config = ConfigDict(extra="forbid")

    name: PackageName | None = None
    kind: PackageKind | None = None
    length: PackageLength | None = None
    price: PackagePrice | None = None
    is_on_sale: bool | None = None
    password: AdminPassword

    @field_validator("name", "kind", "length", "price", "is_on_sale", mode="before")
    @classmethod
    def refuse_null(cls, value: Any) -> Any:
        if value is None:
            raise ValueError("Leave the field out to keep its value")
        return value


class PackageListParams(PageParams):
    sort: Literal["name", "-name", "price", "-price", "created_at", "-created_at"] = "price"
    kind: PackageKind | None = None


class PackageRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: UUID
    name: str
    kind: PackageKind
    length: int
    price: Decimal
    currency: str
    is_on_sale: bool


class PackageListItem(PackageRead):
    """`sold_this_month` is for an Admin only, and does not count cancelled payments."""

    sold_this_month: int | None = None
