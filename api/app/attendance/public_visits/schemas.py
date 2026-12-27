from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, Field

from app.attendance.guests import GuestCreate
from app.attendance.visit_events import VisitState


class PublicVisitCreate(GuestCreate):
    """The attendance form. A member and a guest send the same fields."""


class PublicVisitRead(BaseModel):
    """What the phone that sent the form sees. Never why it waits, or whose number it is."""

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
