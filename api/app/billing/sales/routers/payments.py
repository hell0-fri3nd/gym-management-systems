from http import HTTPStatus

from fastapi import APIRouter, Response

from ..dependencies import CheckoutServiceDep
from ..schemas import PaymentCreate, SaleRead
from ._shared import desk_only, sale_errors

router = APIRouter(prefix="/payments", tags=["payments"])


@router.post(
    "",
    response_model=SaleRead,
    status_code=HTTPStatus.CREATED,
    summary="Record a payment: any package for a member, or a day pass for a guest",
    dependencies=desk_only,
    responses=sale_errors,
)
async def record_payment(
    body: PaymentCreate, service: CheckoutServiceDep, response: Response
) -> SaleRead:
    sale = await service.record_payment(body)
    response.headers["Location"] = f"/api/v1/payments/{sale.payment_id}"
    return sale
