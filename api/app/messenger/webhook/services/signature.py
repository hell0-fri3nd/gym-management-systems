import hashlib
import hmac
from datetime import timedelta
from typing import Never

from app.core.config import get_settings
from app.core.database import SessionDep
from app.core.exceptions import PermissionDeniedError
from app.core.rate_limit import RateLimit, enforce_rate_limit, from_this_client

from ..schemas import WebhookVerification

# `core/errors.py` records each refusal as `access.denied`. The path is open to the internet, so
# past this many a client gets a 429 and no longer adds rows
REFUSAL_LIMIT = RateLimit("access.denied", 20, timedelta(minutes=10))


class WebhookSignature:
    """Proves that a call comes from Facebook. Refuses everything while a secret is not set."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def verify_setup(self, verification: WebhookVerification) -> str:
        """Return Facebook's challenge. Raises `PermissionDeniedError` for a wrong token."""
        expected = get_settings().facebook_verify_token
        given = verification.verify_token.get_secret_value()
        is_valid = (
            expected is not None
            and verification.mode == "subscribe"
            and hmac.compare_digest(given.encode(), expected.get_secret_value().encode())
        )
        if not is_valid:
            await self._refuse()
        return verification.challenge

    async def verify_body(self, body: bytes, signature: str | None) -> None:
        """Check `X-Hub-Signature-256` over the raw body. Raises `PermissionDeniedError`."""
        secret = get_settings().facebook_app_secret
        if secret is None or signature is None:
            await self._refuse()
        digest = hmac.new(secret.get_secret_value().encode(), body, hashlib.sha256).hexdigest()
        if not hmac.compare_digest(signature.encode(), f"sha256={digest}".encode()):
            await self._refuse()

    async def _refuse(self) -> Never:
        await enforce_rate_limit(self.session, REFUSAL_LIMIT, from_this_client())
        raise PermissionDeniedError("messenger.webhook")
