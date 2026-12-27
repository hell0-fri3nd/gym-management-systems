from ..models import User
from ..schemas import AccountRead


def to_account_read(user: User, roles: frozenset[str]) -> AccountRead:
    """Build what an Admin sees of an account. The hashes only become yes or no."""
    return AccountRead(
        id=user.id,
        name=user.name,
        contact_number=user.contact_number,
        email=user.email,
        roles=sorted(roles),
        specialty=user.specialty,
        account_number=user.account_number,
        is_active=user.is_active,
        has_password=user.password_hash is not None,
        has_pin=user.pin_hash is not None,
        last_seen_at=user.last_seen_at,
        created_at=user.created_at,
    )
