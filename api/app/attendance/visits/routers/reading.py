"""The lists of visits, and a member's own totals."""

from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.core.pagination import Page
from app.core.security import RequireRole, Role

from ..dependencies import VisitListServiceDep, VisitTotalsServiceDep
from ..schemas import VisitListParams, VisitRead, VisitSummaryRead

router = APIRouter(prefix="/visits")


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


@router.get(
    "/summary",
    response_model=VisitSummaryRead,
    summary="Read your own totals and longest streak",
    dependencies=[Depends(RequireRole(Role.MEMBER))],
)
async def read_summary(service: VisitTotalsServiceDep) -> VisitSummaryRead:
    return await service.read()
