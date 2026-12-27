from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field


class PageParams(BaseModel):
    """The query parameters of every list. A resource adds its filters in a subclass."""

    model_config = ConfigDict(extra="forbid")

    page: Annotated[int, Field(ge=1)] = 1
    size: Annotated[int, Field(ge=1, le=100)] = 20
    sort: str | None = None

    @property
    def offset(self) -> int:
        return (self.page - 1) * self.size


class Page[T](BaseModel):
    """One page of a list, and how many rows there are in all."""

    items: list[T]
    page: int
    size: int
    total: int
