from http import HTTPStatus
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Query, Response

from app.billing.memberships import (
    MembershipHistoryServiceDep,
    MembershipListParams,
    MembershipRead,
)
from app.core.pagination import Page

from ..._responses import error_responses
from ..dependencies import CheckoutServiceDep
from ..schemas import MembershipSaleCreate, SaleRead
from ._shared import desk_only, sale_errors

router = APIRouter(prefix="/members/{member_id}/memberships", tags=["memberships"])


@router.get(
    "",
    response_model=Page[MembershipRead],
    summary="List a member's memberships; a member sees only their own",
    responses=error_responses(HTTPStatus.NOT_FOUND),
)
async def list_memberships(
    member_id: UUID,
    params: Annotated[MembershipListParams, Query()],
    service: MembershipHistoryServiceDep,
) -> Page[MembershipRead]:
    return await service.list(member_id, params)


@router.post(
    "",
    response_model=SaleRead,
    status_code=HTTPStatus.CREATED,
    summary="Renew a membership, with its payment",
    dependencies=desk_only,
    responses=sale_errors,
)
async def renew_membership(
    member_id: UUID, body: MembershipSaleCreate, service: CheckoutServiceDep, response: Response
) -> SaleRead:
    sale = await service.sell_membership(member_id, body)
    response.headers["Location"] = f"/api/v1/members/{member_id}/memberships"
    return sale
