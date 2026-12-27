"""The live updates of the front desk."""

from fastapi import APIRouter, Depends
from fastapi.responses import StreamingResponse
from fastapi.sse import EventSourceResponse

from app.core.error_schemas import ErrorResponse
from app.core.security import RequireRole, Role

from ..dependencies import VisitWatchServiceDep

router = APIRouter(prefix="/visits")


@router.get(
    "/events",
    # Not EventSourceResponse: FastAPI then answers 200 before this function can refuse
    response_class=StreamingResponse,
    summary="Watch for visits that change",
    dependencies=[Depends(RequireRole(Role.STAFF, Role.ADMIN))],
    responses={429: {"model": ErrorResponse, "description": "`rate_limited`"}},
)
async def watch_visits(service: VisitWatchServiceDep) -> EventSourceResponse:
    return EventSourceResponse(service.watch())
