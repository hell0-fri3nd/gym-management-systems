from functools import cache
from pathlib import Path

from pydantic import SecretStr

from app.core.exceptions import InvalidValueError


def refuse_common_password(password: SecretStr, field: str) -> None:
    """Raise `InvalidValueError` when the password is on the list of common ones."""
    if password.get_secret_value().casefold() in _common_passwords():
        raise InvalidValueError(
            "common_password", "This password is too common. Choose another one.", field
        )


@cache
def _common_passwords() -> frozenset[str]:
    lines = (Path(__file__).parent / "common_passwords.txt").read_text(encoding="utf-8")
    return frozenset(line.strip().casefold() for line in lines.splitlines() if line.strip())
