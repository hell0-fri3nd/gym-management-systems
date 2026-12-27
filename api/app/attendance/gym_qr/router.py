from typing import Annotated

from fastapi import APIRouter, Query

from app.core.error_schemas import ErrorResponse

from .dependencies import GymQrServiceDep
from .schemas import GymQrRead, GymQrValidityRead

router = APIRouter(prefix="/gym-qr", tags=["gym-qr"])


@router.get("", response_model=GymQrRead, summary="Read the code the gym's QR shows now")
async def read_gym_qr(service: GymQrServiceDep) -> GymQrRead:
    return await service.read()


@router.get(
    "/validity",
    response_model=GymQrValidityRead,
    summary="Check whether a scanned code still counts",
    responses={422: {"model": ErrorResponse, "description": "The code is missing or too long"}},
)
async def check_gym_qr(
    code: Annotated[str, Query(min_length=1, max_length=64, description="From the scanned QR")],
    service: GymQrServiceDep,
) -> GymQrValidityRead:
    return await service.check(code)
