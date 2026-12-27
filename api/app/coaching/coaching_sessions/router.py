from typing import Annotated, Any
from uuid import UUID

from fastapi import APIRouter, Depends, Query

from app.core.error_schemas import ErrorResponse
from app.core.pagination import Page
from app.core.security import RequireRole, Role

from .dependencies import CancellationServiceDep, CoachingSessionServiceDep, SettlementServiceDep
from .schemas import SessionFilters, SessionRead

ERROR: dict[str, Any] = {"model": ErrorResponse}

router = APIRouter(
    prefix="/coaching-sessions",
    tags=["coaching-sessions"],
    responses={401: ERROR, 403: ERROR},
)


@router.get("", response_model=Page[SessionRead], summary="List coaching sessions")
async def list_sessions(
    filters: Annotated[SessionFilters, Query()], service: CoachingSessionServiceDep
) -> Page[SessionRead]:
    return await service.list_sessions(filters)


@router.post(
    "/{session_id}/cancel",
    response_model=SessionRead,
    summary="Cancel a coaching session",
    responses={404: ERROR, 409: ERROR},
)
async def cancel_session(session_id: UUID, service: CancellationServiceDep) -> SessionRead:
    return await service.cancel(session_id)


@router.post(
    "/{session_id}/complete",
    response_model=SessionRead,
    summary="Mark a coaching session as done",
    responses={404: ERROR, 409: ERROR},
    dependencies=[Depends(RequireRole(Role.COACH))],
)
async def complete_session(session_id: UUID, service: SettlementServiceDep) -> SessionRead:
    return await service.complete(session_id)


@router.post(
    "/{session_id}/miss",
    response_model=SessionRead,
    summary="Mark a coaching session as missed",
    responses={404: ERROR, 409: ERROR},
    dependencies=[Depends(RequireRole(Role.COACH))],
)
async def miss_session(session_id: UUID, service: SettlementServiceDep) -> SessionRead:
    return await service.miss(session_id)
