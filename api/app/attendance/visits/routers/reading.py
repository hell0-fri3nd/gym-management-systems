"""What a member does with their own visits, and the lists."""

from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.core.error_schemas import ErrorResponse
from app.core.pagination import Page
from app.core.security import RequireRole, Role

from ..dependencies import VisitListServiceDep, VisitScanServiceDep, VisitTotalsServiceDep
from ..schemas import VisitListParams, VisitRead, VisitSummaryRead

router = APIRouter(prefix="/visits")

MEMBER_ONLY = [Depends(RequireRole(Role.MEMBER))]


@router.get(
    "",
    response_model=Page[VisitRead],
    summary="List who waits, today's or past visits",
    dependencies=[Depends(RequireRole(Role.STAFF, Role.ADMIN, Role.MEMBER))],
)
async def list_visits(
    params: Annotated[VisitListParams, Query()], service: VisitListServiceDep
) -> Page[VisitRead]:
    return await service.read_page(params)


@router.post(
    "/scan",
    response_model=VisitRead,
    summary="Check in or out in the app",
    dependencies=MEMBER_ONLY,
    responses={
        409: {
            "model": ErrorResponse,
            "description": "`membership_ended` or `visit_already_open`: go to the front desk",
        }
    },
)
async def scan(service: VisitScanServiceDep) -> VisitRead:
    return await service.scan()


@router.get(
    "/summary",
    response_model=VisitSummaryRead,
    summary="Read your own totals and longest streak",
    dependencies=MEMBER_ONLY,
)
async def read_summary(service: VisitTotalsServiceDep) -> VisitSummaryRead:
    return await service.read()
