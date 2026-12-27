from ..models import User
from ..values import MemberProfile


def to_member_profile(user: User) -> MemberProfile:
    """Build a member's profile. The database requires these columns for a member."""
    return MemberProfile(
        id=user.id,
        account_number=user.account_number,
        name=user.name,
        contact_number=user.contact_number,
        email=user.email,
        birth_date=user.birth_date,
        emergency_contact_name=user.emergency_contact_name,
        emergency_contact_number=user.emergency_contact_number,
        consented_at=user.consented_at,
        is_active=user.is_active,
        created_at=user.created_at,
    )
