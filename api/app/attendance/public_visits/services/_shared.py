import hashlib
from typing import Any

from app.attendance.visit_events import Visit


def hash_visit_code(visit_code: str) -> str:
    """Return what is stored of a visit code. It is random and long, so it needs no salt."""
    return hashlib.sha256(visit_code.encode()).hexdigest()


def public_fields(visit: Visit) -> dict[str, Any]:
    """Return the fields of `PublicVisitRead`."""
    return {
        "state": visit.state,
        "name": visit.typed_name,
        "requested_at": visit.started_at,
        "leave_requested_at": visit.leave_requested_at,
        "checked_in_at": visit.checked_in_at,
        "checked_out_at": visit.checked_out_at,
    }
