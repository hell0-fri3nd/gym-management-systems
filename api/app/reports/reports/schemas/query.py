from datetime import date
from enum import StrEnum
from typing import Annotated

from pydantic import BaseModel, ConfigDict, Field

from app.core.security import Role


class ReportPeriod(StrEnum):
    DAY = "day"
    MONTH = "month"


class ReportFormat(StrEnum):
    JSON = "json"
    CSV = "csv"


class DashboardQuery(BaseModel):
    """`view` picks a dashboard for a person with several roles."""

    model_config = ConfigDict(extra="forbid")

    view: Role | None = None


class ReportQuery(BaseModel):
    """One day, or the month that `day` is in, so a report never covers more than 31 days."""

    model_config = ConfigDict(extra="forbid")

    period: ReportPeriod = ReportPeriod.MONTH
    day: Annotated[date, Field(ge=date(2000, 1, 1), le=date(2100, 12, 31))] | None = None
    format: ReportFormat = ReportFormat.JSON
