from dataclasses import asdict
from typing import Any

from app.billing.memberships import MembershipSummary
from app.identity.users import MemberProfile

from ..schemas import CurrentMembershipRead


def to_member_fields(
    member: MemberProfile, membership: MembershipSummary | None
) -> dict[str, Any]:
    """Return the fields of the member schemas; each one keeps those it declares."""
    current = membership and CurrentMembershipRead(
        id=membership.id,
        package_id=membership.package_id,
        package_name=membership.package_name,
        starts_on=membership.starts_on,
        ends_on=membership.ends_on,
        status=membership.state,
    )
    return asdict(member) | {"membership": current}
