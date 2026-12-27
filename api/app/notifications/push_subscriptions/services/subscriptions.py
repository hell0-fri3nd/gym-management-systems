import hmac

from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert

from app.core.audit import AuditEntry, record
from app.core.database import SessionDep
from app.core.exceptions import ConflictError, NotFoundError
from app.core.security import CurrentUser

from ..models import PushSubscription
from ..schemas import PushSubscriptionCreate, PushSubscriptionDelete, PushSubscriptionRead

TARGET = "push_subscriptions"


class PushSubscriptionService:
    """The phones a person allows to receive alerts."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def subscribe(self, data: PushSubscriptionCreate) -> PushSubscriptionRead:
        """Save this phone for the signed-in person. Sending it again changes nothing.

        Raises `ConflictError` when the endpoint is someone else's and the keys do not match.
        """
        statement = (
            insert(PushSubscription)
            .values(
                user_id=self.user.id, endpoint=data.endpoint, keys=data.keys.model_dump(mode="json")
            )
            .on_conflict_do_nothing(index_elements=["endpoint"])
            .returning(PushSubscription)
        )
        if subscription := await self.session.scalar(statement):
            entry = AuditEntry(
                action="push_subscription.create", target_type=TARGET, target_id=subscription.id
            )
            record(self.session, entry)
        else:
            subscription = await self._update(data)
        await self.session.commit()
        return PushSubscriptionRead.model_validate(subscription)

    async def _update(self, data: PushSubscriptionCreate) -> PushSubscription:
        subscription = await self._lock(data.endpoint)
        keys = data.keys.model_dump(mode="json")
        if subscription is None:
            raise ConflictError("push_subscription_changed", "Please try again.")
        is_own = subscription.user_id == self.user.id
        has_same_keys = hmac.compare_digest(subscription.keys["auth"], keys["auth"])
        if is_own and has_same_keys:
            return subscription
        # A shared phone keeps its endpoint and keys when another person signs in. Only that
        # phone's browser knows the keys, so an endpoint alone never takes someone's alerts
        if not is_own and not has_same_keys:
            raise ConflictError("push_subscription_taken", "This phone could not be added.")
        owner = {"before": str(subscription.user_id), "after": str(self.user.id)}
        changes = {"keys": "changed"} if is_own else {"user_id": owner}
        subscription.user_id = self.user.id
        subscription.keys = keys
        entry = AuditEntry(
            action="push_subscription.update",
            target_type=TARGET,
            target_id=subscription.id,
            changes=changes,
        )
        record(self.session, entry)
        return subscription

    async def unsubscribe(self, data: PushSubscriptionDelete) -> None:
        """Delete the person's own phone. Raises `NotFoundError` when it is not theirs."""
        subscription = await self._lock(data.endpoint)
        if subscription is None or subscription.user_id != self.user.id:
            raise NotFoundError("push_subscription_not_found", "This phone is not set up.")
        await self.session.delete(subscription)
        entry = AuditEntry(
            action="push_subscription.delete", target_type=TARGET, target_id=subscription.id
        )
        record(self.session, entry)
        await self.session.commit()

    async def _lock(self, endpoint: str) -> PushSubscription | None:
        statement = select(PushSubscription).where(PushSubscription.endpoint == endpoint)
        return await self.session.scalar(statement.with_for_update())
