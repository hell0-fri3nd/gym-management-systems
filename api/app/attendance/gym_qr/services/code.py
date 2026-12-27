import base64
import hashlib
import hmac
from datetime import UTC, datetime, timedelta

from app.core.clock import utc_now
from app.core.config import get_settings

CODE_LIFETIME = timedelta(minutes=1)
# Codes before this one that still count: at least 4 minutes to fill in the form
EARLIER_CODES = 4
CODE_BYTES = 9


def current_code(now: datetime) -> tuple[str, datetime]:
    """Return the code the QR shows at that moment, and when the next one starts."""
    lifetime = int(CODE_LIFETIME.total_seconds())
    period = int(now.timestamp()) // lifetime
    return _create_code(period), datetime.fromtimestamp((period + 1) * lifetime, UTC)


def is_qr_code_current(code: str | None) -> bool:
    """Say whether this code was on the gym's screen in the last few minutes."""
    if code is None:
        return False
    now = utc_now()
    codes = [
        current_code(now - CODE_LIFETIME * periods_ago)[0]
        for periods_ago in range(EARLIER_CODES + 1)
    ]
    # Bytes: comparing strings refuses anything that is not ASCII
    return any(hmac.compare_digest(code.encode(), known.encode()) for known in codes)


def _create_code(period: int) -> str:
    secret = get_settings().jwt_secret.get_secret_value().encode()
    # Named, so it is never the signature of anything else made with this secret
    digest = hmac.new(secret, f"gym-qr:{period}".encode(), hashlib.sha256).digest()
    return base64.urlsafe_b64encode(digest[:CODE_BYTES]).decode()
