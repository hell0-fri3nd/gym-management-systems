from typing import Annotated

from fastapi import Depends

from .services import PushSubscriptionService

PushSubscriptionServiceDep = Annotated[PushSubscriptionService, Depends()]
