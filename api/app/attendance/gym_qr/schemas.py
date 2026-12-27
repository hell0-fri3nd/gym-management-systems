from datetime import datetime
from typing import Annotated

from pydantic import BaseModel, Field


class GymQrRead(BaseModel):
    """The code in the gym's QR right now."""

    code: str
    changes_at: datetime
    seconds_left: Annotated[
        int, Field(gt=0, description="The same, for a screen whose clock may be wrong")
    ]


class GymQrDisplayCreated(BaseModel):
    """What lets one screen show the QR, and nothing else."""

    display_token: Annotated[
        str,
        Field(description="Send it back in the `X-Display-Token` header, never in a URL"),
    ]
    expires_at: datetime
