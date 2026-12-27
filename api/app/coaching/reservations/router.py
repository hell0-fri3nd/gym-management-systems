from typing import Any

from fastapi import APIRouter, Response, status

from app.coaching.coaching_sessions import SessionRead
from app.core.error_schemas import ErrorResponse

from .dependencies import ReservationServiceDep
from .schemas import SessionCreate

ERROR: dict[str, Any] = {"model": ErrorResponse}

# The same path as the sessions. A resource of its own, because reserving needs the coaches'
# open times, and those already need the sessions
router = APIRouter(prefix="/coaching-sessions", tags=["coaching-sessions"])


@router.post(
    "",
    response_model=SessionRead,
    status_code=status.HTTP_201_CREATED,
    summary="Reserve a coaching session",
    responses={401: ERROR, 403: ERROR, 404: ERROR, 409: ERROR},
)
async def reserve_session(
    body: SessionCreate, service: ReservationServiceDep, response: Response
) -> SessionRead:
    read = await service.reserve(body)
    response.headers["Location"] = "/api/v1/coaching-sessions"
    return read
