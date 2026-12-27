from http import HTTPStatus

from fastapi import APIRouter

from .._responses import error_responses
from .dependencies import BodyMeasurementServiceDep
from .schemas import BodyMeasurementRead, BodyMeasurementWrite

router = APIRouter(
    prefix="/users/me/body-measurement",
    tags=["body-measurements"],
    responses=error_responses(HTTPStatus.UNAUTHORIZED),
)

NOTHING_SAVED = error_responses(HTTPStatus.NOT_FOUND)


@router.get(
    "",
    response_model=BodyMeasurementRead,
    summary="Read your saved height and weight",
    responses=NOTHING_SAVED,
)
async def read_body_measurement(service: BodyMeasurementServiceDep) -> BodyMeasurementRead:
    return await service.read()


@router.put("", response_model=BodyMeasurementRead, summary="Save your height and weight")
async def save_body_measurement(
    measured: BodyMeasurementWrite, service: BodyMeasurementServiceDep
) -> BodyMeasurementRead:
    return await service.save(measured)


@router.delete(
    "",
    status_code=HTTPStatus.NO_CONTENT,
    response_model=None,
    summary="Delete your saved height and weight",
    responses=NOTHING_SAVED,
)
async def delete_body_measurement(service: BodyMeasurementServiceDep) -> None:
    await service.delete()
