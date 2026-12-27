from typing import Annotated

from fastapi import Depends

from .services import ManualReminder, ReminderRun

ManualReminderDep = Annotated[ManualReminder, Depends()]
ReminderRunDep = Annotated[ReminderRun, Depends()]
