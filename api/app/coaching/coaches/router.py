from typing import Annotated, Any
from uuid import UUID

from fastapi import APIRouter, Depends, Query

from app.core.error_schemas import ErrorResponse
from app.core.pagination import Page, PageParams
from app.core.security import RequireRole, Role

from .dependencies import AvailabilityServiceDep, ClientServiceDep, CoachServiceDep
from .schemas import (
    AvailabilityRead,
    AvailabilityReplace,
    ClientRead,
    CoachRead,
    SlotRange,
    SlotRead,
)

ERROR: dict[str, Any] = {"model": ErrorResponse}
COACH_ONLY = [Depends(RequireRole(Role.COACH))]

router = APIRouter(prefix="/coaches", tags=["coaches"], responses={401: ERROR})


@router.get("", response_model=Page[CoachRead], summary="List active coaches")
async def list_coaches(
    params: Annotated[PageParams, Query()], service: CoachServiceDep
) -> Page[CoachRead]:
    return await service.list_coaches(params)


@router.get(
    "/me/availability",
    response_model=AvailabilityRead,
    summary="Read your own available times",
    responses={403: ERROR},
    dependencies=COACH_ONLY,
)
async def read_availability(service: AvailabilityServiceDep) -> AvailabilityRead:
    return await service.read()


@router.put(
    "/me/availability",
    response_model=AvailabilityRead,
    summary="Replace your own available times",
    responses={403: ERROR},
    dependencies=COACH_ONLY,
)
async def replace_availability(
    body: AvailabilityReplace, service: AvailabilityServiceDep
) -> AvailabilityRead:
    return await service.replace(body)


@router.get(
    "/me/clients",
    response_model=Page[ClientRead],
    summary="List your own clients",
    responses={403: ERROR},
    dependencies=COACH_ONLY,
)
async def list_clients(
    params: Annotated[PageParams, Query()], service: ClientServiceDep
) -> Page[ClientRead]:
    return await service.list_clients(params)


@router.get(
    "/{coach_id}/slots",
    response_model=list[SlotRead],
    summary="List a coach's times, with the taken ones marked",
    responses={404: ERROR},
)
async def list_slots(
    coach_id: UUID, days: Annotated[SlotRange, Query()], service: CoachServiceDep
) -> list[SlotRead]:
    return await service.list_slots(coach_id, days)
