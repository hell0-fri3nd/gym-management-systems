from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, Field

from app.attendance.guests import GuestCreate
from app.attendance.visit_events import VisitState


class PublicVisitCreate(GuestCreate):
    """The attendance form. A member and a guest send the same fields."""

    qr_code: Annotated[
        str | None,
        Field(max_length=64, description="From the gym's QR. Without a current one, Staff decide"),
    ] = None


class PublicVisitRead(BaseModel):
    """What the phone that sent the form sees. Never why it waits, or whose email it is."""

    state: VisitState
    name: Annotated[str, Field(description="As typed on the form")]
    requested_at: datetime
    leave_requested_at: datetime | None
    checked_in_at: datetime | None
    checked_out_at: datetime | None


class PublicVisitCreated(PublicVisitRead):
    visit_code: Annotated[
        str,
        Field(description="Shown once. Send it back in the `X-Visit-Code` header, never in a URL"),
    ]
