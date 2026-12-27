from uuid import UUID

from pydantic import BaseModel

from app.billing.memberships import MembershipState


class ClientRead(BaseModel):
    """All a coach may see of a client. The ids are only for adding a session for them."""

    member_user_id: UUID
    name: str
    membership_status: MembershipState | None
    sessions_left: int
    # The oldest pack with a session left. None when all are used
    coaching_pack_id: UUID | None
