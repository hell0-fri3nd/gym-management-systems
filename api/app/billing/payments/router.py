from http import HTTPStatus
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query

from app.core.pagination import Page
from app.core.security import RequireRole, Role

from .._responses import error_responses
from .dependencies import PaymentCancellationServiceDep, PaymentServiceDep
from .schemas import PaymentCancel, PaymentListParams, PaymentRead

# `POST /payments` is in `sales`: recording a payment also gives the person what they bought
router = APIRouter(
    prefix="/payments",
    tags=["payments"],
    dependencies=[Depends(RequireRole(Role.STAFF, Role.ADMIN))],
)


@router.get(
    "",
    response_model=Page[PaymentRead],
    summary="List payments, cancelled ones included",
    responses=error_responses(HTTPStatus.FORBIDDEN),
)
async def list_payments(
    params: Annotated[PaymentListParams, Query()], service: PaymentServiceDep
) -> Page[PaymentRead]:
    return await service.list(params)


@router.post(
    "/{payment_id}/cancel",
    response_model=PaymentRead,
    summary="Cancel a payment and what it bought, with an Admin's password and a reason",
    responses=error_responses(
        HTTPStatus.FORBIDDEN,
        HTTPStatus.NOT_FOUND,
        HTTPStatus.CONFLICT,
        HTTPStatus.TOO_MANY_REQUESTS,
    ),
)
async def cancel_payment(
    payment_id: UUID, body: PaymentCancel, service: PaymentCancellationServiceDep
) -> PaymentRead:
    return await service.cancel(payment_id, body)
