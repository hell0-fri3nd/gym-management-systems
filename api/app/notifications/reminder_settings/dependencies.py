from typing import Annotated

from fastapi import Depends

from .services import ReminderSettingService

ReminderSettingServiceDep = Annotated[ReminderSettingService, Depends()]
