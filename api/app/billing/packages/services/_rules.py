from typing import Any

from app.core.exceptions import InvalidValueError

from ..values import PackageKind


def check_length(kind: str, length: int) -> None:
    """Raise `InvalidValueError` when the kind cannot have this length."""
    if kind == PackageKind.DAY_PASS and length != 1:
        raise InvalidValueError("invalid_length", "A day pass lasts 1 day.", "length")


def for_audit(value: Any) -> Any:
    """Return the value in a form JSON can hold: a price as text, never a float."""
    return value if isinstance(value, bool | int) else str(value)
