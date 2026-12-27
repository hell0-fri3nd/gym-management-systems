from typing import Annotated

from fastapi import Depends

from .services import WebhookService, WebhookSignature

WebhookServiceDep = Annotated[WebhookService, Depends()]
WebhookSignatureDep = Annotated[WebhookSignature, Depends()]
