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


class GymQrValidityRead(BaseModel):
    """Whether a scanned code still counts."""

    is_current: Annotated[bool, Field(description="False for an old code and for a wrong one")]
