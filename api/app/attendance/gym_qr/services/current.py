from math import ceil

from app.core.clock import utc_now

from ..schemas import GymQrRead, GymQrValidityRead
from .code import current_code, is_qr_code_current


class GymQrService:
    """Gives any screen the code to show. Public: `/qr` opens without signing in."""

    async def read(self) -> GymQrRead:
        """Return the code of this moment."""
        now = utc_now()
        code, changes_at = current_code(now)
        seconds_left = ceil((changes_at - now).total_seconds())
        return GymQrRead(code=code, changes_at=changes_at, seconds_left=seconds_left)

    async def check(self, code: str) -> GymQrValidityRead:
        """Say whether a scanned code still counts, before the person fills in the form."""
        return GymQrValidityRead(is_current=is_qr_code_current(code))
