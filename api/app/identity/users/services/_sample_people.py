from datetime import date
from typing import Any

from app.core.clock import utc_now
from app.core.security import Role

SPECIALTY = "Strength and mobility"

# Sign in as `<role>@example.com`, a domain that never belongs to anyone
SAMPLE_PEOPLE: dict[Role, dict[str, Any]] = {
    role: {
        "name": f"Sample {role.value.title()}",
        "email": f"{role.value}@example.com",
        "contact_number": f"0917000000{number}",
    }
    for number, role in enumerate([Role.ADMIN, Role.STAFF, Role.COACH, Role.MEMBER], start=1)
}


def member_columns(account_number: str) -> dict[str, Any]:
    """Return the five columns a member must have."""
    return {
        "account_number": account_number,
        "birth_date": date(1995, 1, 15),
        "emergency_contact_name": "Sample Emergency Contact",
        "emergency_contact_number": "09170000009",
        "consented_at": utc_now(),
    }
