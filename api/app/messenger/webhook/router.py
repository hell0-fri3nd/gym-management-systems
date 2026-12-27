from typing import Annotated, Any

from fastapi import APIRouter, Header, Query, Request
from fastapi.responses import PlainTextResponse

from app.core.error_schemas import ErrorResponse

from .dependencies import WebhookServiceDep, WebhookSignatureDep
from .schemas import WebhookReceipt, WebhookVerification

REFUSED: dict[int | str, dict[str, Any]] = {
    403: {"model": ErrorResponse, "description": "Not from Facebook"},
    429: {"model": ErrorResponse, "description": "Refused too often"},
}

# Public: Facebook proves itself with the verify token, then with a signature on every call
router = APIRouter(prefix="/messenger/webhook", tags=["messenger-webhook"], responses=REFUSED)


@router.get(
    "",
    response_model=str,
    response_class=PlainTextResponse,
    summary="Answer Facebook's check when the webhook is set up",
)
async def verify_webhook(
    verification: Annotated[WebhookVerification, Query()], signature: WebhookSignatureDep
) -> str:
    return await signature.verify_setup(verification)


# The raw request, not a schema: the signature is checked on the exact bytes before parsing
@router.post("", response_model=WebhookReceipt, summary="Receive Messenger events from Facebook")
async def receive_events(
    request: Request,
    service: WebhookServiceDep,
    x_hub_signature_256: Annotated[str | None, Header()] = None,
) -> WebhookReceipt:
    return await service.receive(await request.body(), x_hub_signature_256)
