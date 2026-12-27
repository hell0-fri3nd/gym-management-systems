from typing import Annotated

from fastapi import Depends

from .services import NotificationService

NotificationServiceDep = Annotated[NotificationService, Depends()]
