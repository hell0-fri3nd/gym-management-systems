"""A member's own open visit."""

from typing import Any

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from fastapi.sse import EventSourceResponse

from app.core.error_schemas import ErrorResponse
from app.core.security import RequireRole, Role

from ..dependencies import OwnVisitServiceDep
from ..schemas import VisitRead

router = APIRouter(prefix="/visits/current", dependencies=[Depends(RequireRole(Role.MEMBER))])

NOT_FOUND: dict[str, Any] = {
    "model": ErrorResponse,
    "description": "`visit_not_found`: no open visit",
}


@router.get(
    "",
    response_model=VisitRead,
    summary="Read your own open visit",
    responses={404: NOT_FOUND},
)
async def read_own_visit(service: OwnVisitServiceDep) -> VisitRead:
    return await service.read()


@router.post(
    "",
    response_model=VisitRead,
    summary="Ask Staff to check you in",
    responses={
        409: {
            "model": ErrorResponse,
            "description": "`membership_ended` or `visit_already_open`: go to the front desk",
        }
    },
)
async def request_check_in(service: OwnVisitServiceDep) -> VisitRead:
    return await service.request()


@router.post(
    "/cancel",
    response_model=VisitRead,
    summary="Cancel your own check-in request",
    responses={
        404: NOT_FOUND,
        409: {"model": ErrorResponse, "description": "`visit_not_waiting`: already checked in"},
    },
)
async def cancel_check_in_request(service: OwnVisitServiceDep) -> VisitRead:
    return await service.cancel()


@router.post(
    "/check-out",
    response_model=VisitRead,
    summary="Check yourself out",
    responses={
        404: NOT_FOUND,
        409: {"model": ErrorResponse, "description": "`visit_not_checked_in`"},
    },
)
async def check_out_own_visit(service: OwnVisitServiceDep) -> VisitRead:
    return await service.check_out()


@router.get(
    "/events",
    # Not EventSourceResponse: FastAPI then answers 200 before this function can refuse
    response_class=StreamingResponse,
    summary="Watch for changes to your own open visit",
    responses={
        404: NOT_FOUND,
        429: {"model": ErrorResponse, "description": "`rate_limited`"},
    },
)
async def watch_own_visit(service: OwnVisitServiceDep) -> EventSourceResponse:
    return EventSourceResponse(await service.watch())
