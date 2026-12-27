from fastapi import APIRouter, Depends

from app.core.error_schemas import ErrorResponse
from app.core.security import RequireRole, Role

from .dependencies import OpeningHourServiceDep
from .schemas import OpeningHoursRead, OpeningHoursReplace

router = APIRouter(
    prefix="/opening-hours",
    tags=["opening-hours"],
    responses={401: {"model": ErrorResponse, "description": "Not signed in"}},
)


@router.get("", response_model=OpeningHoursRead, summary="Read the weekly hours and holidays")
async def read_opening_hours(service: OpeningHourServiceDep) -> OpeningHoursRead:
    return await service.read()


@router.put(
    "",
    response_model=OpeningHoursRead,
    summary="Replace the weekly hours and holidays",
    dependencies=[Depends(RequireRole(Role.ADMIN))],
    responses={
        403: {"model": ErrorResponse, "description": "Not an Admin"},
        409: {"model": ErrorResponse, "description": "`opening_hours_changed`"},
    },
)
async def replace_opening_hours(
    body: OpeningHoursReplace, service: OpeningHourServiceDep
) -> OpeningHoursRead:
    return await service.replace(body)
