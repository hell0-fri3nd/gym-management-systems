from datetime import date, timedelta
from typing import Annotated

from fastapi import Depends

from app.core.clock import manila_now
from app.core.database import SessionDep
from app.notifications.notifications import NotifierDep, may_remind_at
from app.notifications.reminder_settings import ReminderSettingDirectory, ReminderSettingValues

from ._shared import build_notices
from .audience import ReminderAudience


class ReminderRun:
    """The daily renewal reminders. A job calls it at the saved `send_time`; it needs no user."""

    def __init__(
        self,
        session: SessionDep,
        notifier: NotifierDep,
        settings: Annotated[ReminderSettingDirectory, Depends()],
        audience: Annotated[ReminderAudience, Depends()],
    ) -> None:
        self.session = session
        self.notifier = notifier
        self.settings = settings
        self.audience = audience

    async def send_due(self, day: date) -> int:
        """Send the reminders due on a day and return how many texts, emails and alerts went out.

        Running it again the same day sends nothing twice. Does nothing when reminders are off,
        and before 8 AM or after 8 PM.
        """
        settings = await self.settings.get()
        if settings.is_enabled and may_remind_at(manila_now()):
            for offset_days in _ticked_offsets(settings):
                await self._queue(day, offset_days, settings)
        await self.session.commit()
        return await self.notifier.deliver_pending()

    async def _queue(self, day: date, offset_days: int, settings: ReminderSettingValues) -> None:
        # -7 is seven days before the end, so the membership ends seven days from `day`
        ends_on = day - timedelta(days=offset_days)
        for target in await self.audience.find(ends_on, offset_days):
            for notice in build_notices(target, settings, day):
                await self.notifier.notify(notice)


def _ticked_offsets(settings: ReminderSettingValues) -> list[int]:
    is_ticked = {
        -7: settings.is_7_days_before_enabled,
        -3: settings.is_3_days_before_enabled,
        0: settings.is_end_day_enabled,
        3: settings.is_3_days_after_enabled,
    }
    return [offset_days for offset_days, is_on in is_ticked.items() if is_on]
