from math import ceil

from app.core.audit import AuditEntry, record
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.security import (
    CurrentUser,
    Role,
    create_display_token,
    decode_display_token,
    require_role,
)

from ..schemas import GymQrDisplayCreated, GymQrRead
from .code import current_code


class GymQrDisplayService:
    """Lets a screen at the front desk show the QR after its Staff member walks away."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def start(self) -> GymQrDisplayCreated:
        """Return a token that only reads the QR code."""
        require_role(self.user, Role.STAFF, Role.ADMIN)
        token, expires_at = create_display_token(self.user.id, self.user.session_id)
        record(self.session, AuditEntry(action="gym_qr.display", target_type="gym_qr"))
        await self.session.commit()
        return GymQrDisplayCreated(display_token=token, expires_at=expires_at)


class GymQrService:
    """Gives a started screen the code to show."""

    async def read(self, display_token: str) -> GymQrRead:
        """Return the code of this moment. Raises `UnauthenticatedError` for a wrong token."""
        decode_display_token(display_token)
        now = utc_now()
        code, changes_at = current_code(now)
        seconds_left = ceil((changes_at - now).total_seconds())
        return GymQrRead(code=code, changes_at=changes_at, seconds_left=seconds_left)
