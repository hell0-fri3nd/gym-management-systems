from typing import Annotated

from fastapi import Depends

from .services import WebhookService

WebhookServiceDep = Annotated[WebhookService, Depends()]
