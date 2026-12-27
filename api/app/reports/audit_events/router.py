from typing import Annotated

from fastapi import APIRouter, Depends, Query

from app.core.error_schemas import ErrorResponse
from app.core.pagination import Page
from app.core.security import RequireRole, Role

from .dependencies import AuditEventServiceDep
from .schemas import AuditEventFilters, AuditEventRead

router = APIRouter(
    prefix="/audit-events",
    tags=["audit-events"],
    dependencies=[Depends(RequireRole(Role.ADMIN))],
    responses={
        401: {"model": ErrorResponse, "description": "Not signed in"},
        403: {"model": ErrorResponse, "description": "Not an Admin"},
    },
)


@router.get("", response_model=Page[AuditEventRead], summary="Read the activity log")
async def list_audit_events(
    filters: Annotated[AuditEventFilters, Query()], service: AuditEventServiceDep
) -> Page[AuditEventRead]:
    return await service.list_events(filters)
