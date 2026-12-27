from app.core.audit import AuditEntry, record
from app.core.clock import at_manila, manila_today
from app.core.database import SessionDep
from app.core.security import CurrentUser, Role, require_role
from app.notifications.notifications import (
    RENEWAL_REMINDER,
    DeliveryCounts,
    DeliveryStatisticsDep,
    NotificationChannel,
)

from ..schemas import (
    ChannelCountRead,
    FailureReasonRead,
    ReminderSettingRead,
    ReminderSettingUpdate,
    ReminderSettingValues,
)
from ._shared import TARGET, lock_or_create
from .directory import ReminderSettingDirectory


class ReminderSettingService:
    """The one set of renewal reminder settings."""

    def __init__(
        self, session: SessionDep, user: CurrentUser, statistics: DeliveryStatisticsDep
    ) -> None:
        self.session = session
        self.user = user
        self.statistics = statistics

    async def read(self) -> ReminderSettingRead:
        """Return the settings and this month's sent and failed counts."""
        require_role(self.user, Role.ADMIN)
        values = await ReminderSettingDirectory(self.session).get()
        await self.session.commit()
        return await self._with_counts(values)

    async def replace(self, data: ReminderSettingUpdate) -> ReminderSettingRead:
        """Save every setting, and record the ones that changed."""
        require_role(self.user, Role.ADMIN)
        setting = await lock_or_create(self.session)
        before = ReminderSettingValues.model_validate(setting).model_dump(mode="json")
        after = data.model_dump(mode="json")
        changes = {
            name: {"before": before[name], "after": value}
            for name, value in after.items()
            if before[name] != value
        }
        for name in changes:
            setattr(setting, name, getattr(data, name))
        if changes:
            entry = AuditEntry(
                action="reminder_settings.update",
                target_type=TARGET,
                target_id=setting.id,
                changes=changes,
            )
            record(self.session, entry)
        await self.session.commit()
        return await self._with_counts(data)

    async def _with_counts(self, values: ReminderSettingValues) -> ReminderSettingRead:
        month_start = at_manila(manila_today().replace(day=1))
        counts = await self.statistics.count_since(RENEWAL_REMINDER, month_start)
        return ReminderSettingRead(
            **values.model_dump(),
            channels_this_month=_list_channels(counts),
            failure_reasons_this_month=[
                FailureReasonRead(reason=reason, count=count)
                for reason, count in counts.failure_reasons.most_common()
            ],
        )


def _list_channels(counts: DeliveryCounts) -> list[ChannelCountRead]:
    return [
        ChannelCountRead(channel=channel, sent=counts.sent[channel], failed=counts.failed[channel])
        for channel in NotificationChannel
    ]
