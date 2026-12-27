from datetime import date
from typing import Annotated
from uuid import UUID

from pydantic import BaseModel, Field

from app.billing.memberships import MembershipState

from .query import ReportPeriod


class AttendanceDay(BaseModel):
    day: date
    check_ins: int
    walk_ins: int


class BusyHour(BaseModel):
    """`weekday` is 1 Monday to 7 Sunday, `hour` 0 to 23, both in Asia/Manila."""

    weekday: Annotated[int, Field(ge=1, le=7)]
    hour: Annotated[int, Field(ge=0, le=23)]
    average_check_ins: float


class InactiveMember(BaseModel):
    """`last_visit_on` is None when they have never come as a member."""

    member_id: UUID
    name: str
    last_visit_on: date | None
    membership_ends_on: date
    membership_state: MembershipState


class AttendanceReport(BaseModel):
    """`busy_hours` leaves out hours without a check-in. `inactive_members` is as of today."""

    period: ReportPeriod
    starts_on: date
    ends_on: date
    check_ins: int
    check_ins_per_day: float
    walk_ins: int
    members_who_came: int
    active_members: int
    days: list[AttendanceDay]
    busy_hours: list[BusyHour]
    busiest: BusyHour | None
    inactive_members: list[InactiveMember]
