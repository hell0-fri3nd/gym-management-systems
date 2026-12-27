from uuid import UUID

from app.core.audit import AuditEntry, record
from app.core.database import SessionDep

from ..models import CoachingPack
from ..values import NewCoachingPack


class CoachingPackIssuing:
    """Gives a member the coaching pack they paid for. Never commits: the sale does."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def issue(self, new: NewCoachingPack) -> UUID:
        """Save the pack and return its id. The caller has checked the coach."""
        pack = CoachingPack(
            member_user_id=new.member_user_id,
            coach_user_id=new.coach_user_id,
            package_id=new.package_id,
            payment_id=new.payment_id,
            session_count=new.session_count,
        )
        self.session.add(pack)
        await self.session.flush()
        entry = AuditEntry(
            action="coaching_pack.create",
            target_type="coaching_packs",
            target_id=pack.id,
            changes={
                "member_user_id": {"before": None, "after": str(new.member_user_id)},
                "coach_user_id": {"before": None, "after": str(new.coach_user_id)},
                "payment_id": {"before": None, "after": str(new.payment_id)},
                "session_count": {"before": None, "after": new.session_count},
            },
        )
        record(self.session, entry)
        return pack.id
