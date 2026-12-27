from typing import Annotated

from fastapi import Depends

from .services import PushSubscriptionDirectory, PushSubscriptionService

PushSubscriptionDirectoryDep = Annotated[PushSubscriptionDirectory, Depends()]
PushSubscriptionServiceDep = Annotated[PushSubscriptionService, Depends()]
