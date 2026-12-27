from sqlalchemy import select

from app.core.database import SessionDep

from ..models import ReminderSetting
from ..schemas import ReminderSettingValues
from ._shared import lock_or_create


class ReminderSettingDirectory:
    """The reminder settings, for the services that send reminders."""

    def __init__(self, session: SessionDep) -> None:
        self.session = session

    async def get(self) -> ReminderSettingValues:
        """Return the settings. The first use adds the defaults to the caller's transaction."""
        if (setting := await self.session.scalar(select(ReminderSetting))) is None:
            setting = await lock_or_create(self.session)
        return ReminderSettingValues.model_validate(setting)
