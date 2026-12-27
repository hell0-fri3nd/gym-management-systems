from http import HTTPStatus
from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.core.pagination import Page
from app.core.security import RequireRole, Role

from .._responses import error_responses
from .dependencies import MembershipServiceDep
from .schemas import RenewalListParams, RenewalRead

router = APIRouter(prefix="/memberships", tags=["memberships"])


@router.get(
    "",
    response_model=Page[RenewalRead],
    summary="List members who are expiring or expired and have not renewed",
    dependencies=[Depends(RequireRole(Role.STAFF, Role.ADMIN))],
    responses=error_responses(HTTPStatus.FORBIDDEN),
)
async def list_renewals(
    params: Annotated[RenewalListParams, Query()], service: MembershipServiceDep
) -> Page[RenewalRead]:
    return await service.list_renewals(params)
