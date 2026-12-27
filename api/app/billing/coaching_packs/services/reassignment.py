from dataclasses import asdict, replace
from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import update

from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import ConflictError, NotFoundError
from app.core.security import CurrentUser, Role, require_role

from ..models import CoachingPack
from ..schemas import CoachingPackRead, CoachingPackUpdate
from .coach_check import CoachCheck
from .directory import CoachingPackDirectory


class CoachingPackService:
    """An Admin gives a member's pack to another coach."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        packs: Annotated[CoachingPackDirectory, Depends()],
        coaches: Annotated[CoachCheck, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.packs = packs
        self.coaches = coaches

    async def change_coach(self, pack_id: UUID, body: CoachingPackUpdate) -> CoachingPackRead:
        """Change the pack's coach. Raises `ConflictError` when the pack was cancelled."""
        require_role(self.user, Role.ADMIN)
        if (pack := await self.packs.get(pack_id, for_update=True)) is None:
            raise NotFoundError("coaching_pack_not_found", "Coaching pack not found.")
        if pack.is_cancelled:
            raise ConflictError("coaching_pack_cancelled", "This coaching pack was cancelled.")
        coach = await self.coaches.require_active(body.coach_user_id)
        if coach.id != pack.coach_user_id:
            await self.session.execute(
                update(CoachingPack)
                .where(CoachingPack.id == pack.id)
                .values(coach_user_id=coach.id)
            )
            self._record(pack_id, before=pack.coach_user_id, after=coach.id)
            await self.session.commit()
        changed = replace(pack, coach_user_id=coach.id)
        return CoachingPackRead(**asdict(changed), coach_name=coach.name)

    def _record(self, pack_id: UUID, before: UUID, after: UUID) -> None:
        entry = AuditEntry(
            action="coaching_pack.change_coach",
            target_type="coaching_packs",
            target_id=pack_id,
            changes={"coach_user_id": {"before": str(before), "after": str(after)}},
        )
        record(self.session, entry)
