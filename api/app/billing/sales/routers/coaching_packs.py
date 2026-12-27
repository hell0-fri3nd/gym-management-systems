from http import HTTPStatus
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Query, Response

from app.core.pagination import Page

from ..._responses import error_responses
from ..dependencies import CheckoutServiceDep, MemberPackServiceDep
from ..schemas import CoachingPackSaleCreate, MemberPackListParams, MemberPackRead, SaleRead
from ._shared import desk_only, sale_errors

router = APIRouter(prefix="/members/{member_id}/coaching-packs", tags=["coaching-packs"])


@router.get(
    "",
    response_model=Page[MemberPackRead],
    summary="List a member's coaching packs and sessions left; a member sees only their own",
    responses=error_responses(HTTPStatus.NOT_FOUND),
)
async def list_coaching_packs(
    member_id: UUID,
    params: Annotated[MemberPackListParams, Query()],
    service: MemberPackServiceDep,
) -> Page[MemberPackRead]:
    return await service.list(member_id, params)


@router.post(
    "",
    response_model=SaleRead,
    status_code=HTTPStatus.CREATED,
    summary="Sell a coaching pack with its coach and payment",
    dependencies=desk_only,
    responses=sale_errors,
)
async def sell_coaching_pack(
    member_id: UUID, body: CoachingPackSaleCreate, service: CheckoutServiceDep, response: Response
) -> SaleRead:
    sale = await service.sell_coaching_pack(member_id, body)
    response.headers["Location"] = f"/api/v1/members/{member_id}/coaching-packs"
    return sale
