import hashlib
import hmac
import re

from sqlalchemy import ColumnElement

from app.core.config import get_settings
from app.core.models import AuditEvent


def normalize_identifier(identifier: str) -> str:
    """Return a lowercase email, or the 11 digits of a contact number. Empty for neither."""
    text = identifier.strip().lower()
    if "@" in text:
        return text
    digits = re.sub(r"\D", "", text, flags=re.ASCII)
    return digits if len(digits) == 11 else ""


def hash_identifier(identifier: str) -> str:
    """Return what the audit log keeps in place of the identifier someone typed.

    Tries are counted by it, not by the account, so an unknown account is limited like a
    known one. Keyed, because a plain hash of 11 digits is easy to reverse. The prefix keeps
    it apart from a token, which never contains a colon.
    """
    key = get_settings().jwt_secret.get_secret_value().encode()
    return hmac.new(key, f"identifier:{identifier}".encode(), hashlib.sha256).hexdigest()


def is_about_identifier(identifier_hash: str) -> ColumnElement[bool]:
    """Match the events recorded with this hash in `changes`."""
    return AuditEvent.changes["identifier_hash"].astext == identifier_hash
