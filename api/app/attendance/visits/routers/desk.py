"""What Staff do at the front desk."""

from http import HTTPStatus
from typing import Any
from uuid import UUID

from fastapi import APIRouter, Depends, Response

from app.core.error_schemas import ErrorResponse
from app.core.security import RequireRole, Role

from ..dependencies import (
    DeskCheckInServiceDep,
    VisitApprovalServiceDep,
    VisitSettlementServiceDep,
)
from ..schemas import VisitCheckIn, VisitCreate, VisitRead

ERRORS: dict[int | str, dict[str, Any]] = {
    404: {"model": ErrorResponse, "description": "`visit_not_found` or `member_not_found`"},
    409: {"model": ErrorResponse, "description": "The visit's state, or nothing is paid"},
}

router = APIRouter(
    prefix="/visits",
    dependencies=[Depends(RequireRole(Role.STAFF, Role.ADMIN))],
    responses=ERRORS,
)


@router.post(
    "",
    response_model=VisitRead,
    status_code=HTTPStatus.CREATED,
    summary="Check in a member by name, or a walk-in guest",
)
async def create_visit(
    body: VisitCreate, service: DeskCheckInServiceDep, response: Response
) -> VisitRead:
    visit = await service.create(body)
    response.headers["Location"] = f"/api/v1/visits/{visit.id}"
    return visit


@router.post(
    "/{visit_id}/check-in", response_model=VisitRead, summary="Check in someone who waits"
)
async def check_in(
    visit_id: UUID, body: VisitCheckIn, service: VisitApprovalServiceDep
) -> VisitRead:
    return await service.check_in(visit_id, body)


@router.post("/{visit_id}/check-out", response_model=VisitRead, summary="Check someone out")
async def check_out(visit_id: UUID, service: VisitSettlementServiceDep) -> VisitRead:
    return await service.check_out(visit_id)


@router.post("/{visit_id}/undo", response_model=VisitRead, summary="Undo an open visit")
async def undo(visit_id: UUID, service: VisitSettlementServiceDep) -> VisitRead:
    return await service.undo(visit_id)
