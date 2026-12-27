from datetime import datetime
from uuid import UUID

from pydantic import BaseModel


class SessionRead(BaseModel):
    """A place the person signed in. It does not say whether that session is still open."""

    id: UUID
    signed_in_at: datetime
    user_agent: str | None
    is_current: bool
