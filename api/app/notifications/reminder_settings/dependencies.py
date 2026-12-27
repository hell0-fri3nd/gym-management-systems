from typing import Annotated

from fastapi import Depends

from .services import ReminderSample, ReminderSettingDirectory, ReminderSettingService

ReminderSampleDep = Annotated[ReminderSample, Depends()]
ReminderSettingDirectoryDep = Annotated[ReminderSettingDirectory, Depends()]
ReminderSettingServiceDep = Annotated[ReminderSettingService, Depends()]
