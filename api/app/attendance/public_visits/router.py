from http import HTTPStatus
from typing import Any

from fastapi import APIRouter, Response
from fastapi.responses import StreamingResponse
from fastapi.sse import EventSourceResponse

from app.core.error_schemas import ErrorResponse

from .dependencies import CurrentVisitServiceDep, PublicCheckInServiceDep, VisitCode
from .schemas import PublicVisitCreate, PublicVisitCreated, PublicVisitRead

router = APIRouter(prefix="/public/visits", tags=["public-visits"])

NOT_FOUND: dict[str, Any] = {
    "model": ErrorResponse,
    "description": "`visit_not_found`, or `visit_ended` once it is over",
}


@router.post(
    "",
    response_model=PublicVisitCreated,
    status_code=HTTPStatus.CREATED,
    summary="Send the attendance form",
    responses={429: {"model": ErrorResponse, "description": "`rate_limited`"}},
)
async def send_form(
    body: PublicVisitCreate, service: PublicCheckInServiceDep, response: Response
) -> PublicVisitCreated:
    response.headers["Location"] = "/api/v1/public/visits/current"
    return await service.send_form(body)


@router.get(
    "/current",
    response_model=PublicVisitRead,
    summary="Read this phone's visit",
    responses={404: NOT_FOUND},
)
async def read_current_visit(
    visit_code: VisitCode, service: CurrentVisitServiceDep
) -> PublicVisitRead:
    return await service.read(visit_code)


@router.get(
    "/current/events",
    # Not EventSourceResponse: FastAPI then answers 200 before this function can refuse
    response_class=StreamingResponse,
    summary="Watch this phone's visit for changes",
    responses={
        404: NOT_FOUND,
        429: {"model": ErrorResponse, "description": "`rate_limited`"},
    },
)
async def watch_current_visit(
    visit_code: VisitCode, service: CurrentVisitServiceDep
) -> EventSourceResponse:
    return EventSourceResponse(await service.watch(visit_code))


@router.post(
    "/current/check-out",
    response_model=PublicVisitRead,
    summary="Check out, or ask to leave as a guest",
    responses={
        404: NOT_FOUND,
        409: {"model": ErrorResponse, "description": "`visit_not_checked_in`"},
    },
)
async def check_out(visit_code: VisitCode, service: CurrentVisitServiceDep) -> PublicVisitRead:
    return await service.check_out(visit_code)
