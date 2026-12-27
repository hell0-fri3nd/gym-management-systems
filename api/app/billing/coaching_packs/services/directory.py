from collections.abc import Collection
from uuid import UUID

from sqlalchemy import ColumnElement, Select, select

from app.billing.packages import PackageDirectoryDep
from app.core.database import SessionDep

from ..._payment_rows import payment_rows
from ..models import CoachingPack
from ..values import CoachingPackSummary


class CoachingPackDirectory:
    """Coaching packs for the other resources, cancelled ones included. Checks no permission."""

    def __init__(self, session: SessionDep, packages: PackageDirectoryDep) -> None:
        self.session = session
        self.packages = packages

    async def get(self, pack_id: UUID, *, for_update: bool = False) -> CoachingPackSummary | None:
        """Return the pack, or None. `for_update` locks its row until the transaction ends."""
        statement = select(CoachingPack).where(CoachingPack.id == pack_id)
        return await self._get_one(statement, for_update)

    async def get_many(self, pack_ids: Collection[UUID]) -> dict[UUID, CoachingPackSummary]:
        """Return the packs that exist, by id. Locks nothing."""
        if not pack_ids:
            return {}
        statement = select(CoachingPack).where(CoachingPack.id.in_(set(pack_ids)))
        return {pack.id: pack for pack in await self._summarize(statement)}

    async def get_by_payment(
        self, payment_id: UUID, *, for_update: bool = False
    ) -> CoachingPackSummary | None:
        """Return the pack a payment bought, or None when it bought something else."""
        statement = select(CoachingPack).where(CoachingPack.payment_id == payment_id)
        return await self._get_one(statement, for_update)

    async def list_for_member(self, member_id: UUID) -> list[CoachingPackSummary]:
        """Return the packs a member bought, newest first."""
        return await self._list(CoachingPack.member_user_id == member_id)

    async def list_for_coach(self, coach_id: UUID) -> list[CoachingPackSummary]:
        """Return the packs that belong to a coach now, newest first."""
        return await self._list(CoachingPack.coach_user_id == coach_id)

    async def _list(self, condition: ColumnElement[bool]) -> list[CoachingPackSummary]:
        statement = (
            select(CoachingPack)
            .where(condition)
            .order_by(CoachingPack.created_at.desc(), CoachingPack.id)
        )
        return await self._summarize(statement)

    async def _get_one(
        self, statement: Select[tuple[CoachingPack]], for_update: bool
    ) -> CoachingPackSummary | None:
        if for_update:
            # A row already in the session is read again, as it is once the lock is given
            statement = statement.with_for_update().execution_options(populate_existing=True)
        return next(iter(await self._summarize(statement)), None)

    async def _summarize(
        self, statement: Select[tuple[CoachingPack]]
    ) -> list[CoachingPackSummary]:
        packs = (await self.session.scalars(statement)).all()
        packages = await self.packages.get_many({pack.package_id for pack in packs})
        # Read after the packs, not joined: a locked pack must see a cancellation it waited for
        cancelled = select(payment_rows.c.id).where(
            payment_rows.c.id.in_([pack.payment_id for pack in packs]),
            payment_rows.c.cancelled_at.is_not(None),
        )
        cancelled_ids = set(await self.session.scalars(cancelled)) if packs else set()
        return [
            CoachingPackSummary(
                id=pack.id,
                member_user_id=pack.member_user_id,
                coach_user_id=pack.coach_user_id,
                package_name=packages[pack.package_id].name,
                session_count=pack.session_count,
                is_cancelled=pack.payment_id in cancelled_ids,
                created_at=pack.created_at,
            )
            for pack in packs
        ]
