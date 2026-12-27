from http import HTTPStatus

from fastapi import APIRouter, Depends

from app.core.error_schemas import ErrorResponse
from app.core.security import RequireRole, Role

from .dependencies import DisplayToken, GymQrDisplayServiceDep, GymQrServiceDep
from .schemas import GymQrDisplayCreated, GymQrRead

router = APIRouter(prefix="/gym-qr", tags=["gym-qr"])


@router.get(
    "",
    response_model=GymQrRead,
    summary="Read the code the gym's QR shows now",
    responses={401: {"model": ErrorResponse, "description": "`invalid_display_token`"}},
)
async def read_gym_qr(display_token: DisplayToken, service: GymQrServiceDep) -> GymQrRead:
    return await service.read(display_token)


@router.post(
    "/displays",
    response_model=GymQrDisplayCreated,
    status_code=HTTPStatus.CREATED,
    summary="Let this screen show the gym's QR",
    dependencies=[Depends(RequireRole(Role.STAFF, Role.ADMIN))],
    responses={
        401: {"model": ErrorResponse, "description": "Not signed in"},
        403: {"model": ErrorResponse, "description": "Not Staff or an Admin"},
    },
)
async def start_display(service: GymQrDisplayServiceDep) -> GymQrDisplayCreated:
    return await service.start()
