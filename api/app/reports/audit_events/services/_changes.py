from typing import Any

from ..schemas import ActivityChange

# Only these show their values. Any other field is listed by name: `visit.*` events hold contact
# numbers, and a field added later must not leak before someone decides that it may be shown
SHOWN_FIELDS = frozenset(
    {
        "amount",
        "channel",
        "channels",
        "currency",
        "ends_on",
        "fields",
        "is_active",
        "is_enabled",
        "is_on_sale",
        "item_name",
        "kind",
        "length",
        "method",
        "package_name",
        "price",
        "roles",
        "session_count",
        "starts_on",
        "status",
    }
)


def to_activity_changes(changes: dict[str, Any] | None) -> list[ActivityChange]:
    """Return the changed fields, with values only where the activity log may show them."""
    return [_to_change(field, value) for field, value in (changes or {}).items()]


def _to_change(field: str, value: Any) -> ActivityChange:
    if field not in SHOWN_FIELDS:
        return ActivityChange(field=field, is_value_shown=False)
    if isinstance(value, dict) and value.keys() <= {"before", "after"}:
        return ActivityChange(
            field=field,
            is_value_shown=True,
            before=value.get("before"),
            after=value.get("after"),
        )
    return ActivityChange(field=field, is_value_shown=True, after=value)
