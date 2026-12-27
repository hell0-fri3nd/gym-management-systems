from collections.abc import Collection
from uuid import UUID

from sqlalchemy import select

from app.core.database import SessionDep

from ..models import PushSubscription

# The API sends to each in turn, so one person cannot make it send without end
MOST_PHONES_PER_PERSON = 10


class PushSubscriptionDirectory:
    """Which phones people allow alerts on, for the services that send them."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def list_endpoints(self, user_id: UUID) -> list[str]:
        """Return the person's newest phones."""
        statement = (
            select(PushSubscription.endpoint)
            .where(PushSubscription.user_id == user_id)
            .order_by(PushSubscription.updated_at.desc())
            .limit(MOST_PHONES_PER_PERSON)
        )
        return list((await self.session.scalars(statement)).all())

    async def filter_with_phone(self, user_ids: Collection[UUID]) -> set[UUID]:
        """Return the people who allow alerts on at least one phone."""
        statement = (
            select(PushSubscription.user_id)
            .where(PushSubscription.user_id.in_(user_ids))
            .distinct()
        )
        return set((await self.session.scalars(statement)).all())
