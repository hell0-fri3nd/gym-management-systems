from http import HTTPStatus
from uuid import UUID

from fastapi import APIRouter, Depends

from app.core.security import RequireRole, Role

from .._responses import error_responses
from .dependencies import CoachingPackServiceDep
from .schemas import CoachingPackRead, CoachingPackUpdate

router = APIRouter(prefix="/coaching-packs", tags=["coaching-packs"])


@router.patch(
    "/{pack_id}",
    response_model=CoachingPackRead,
    summary="Change the coach of a coaching pack",
    dependencies=[Depends(RequireRole(Role.ADMIN))],
    responses=error_responses(
        HTTPStatus.FORBIDDEN, HTTPStatus.NOT_FOUND, HTTPStatus.CONFLICT
    ),
)
async def change_coach(
    pack_id: UUID, body: CoachingPackUpdate, service: CoachingPackServiceDep
) -> CoachingPackRead:
    return await service.change_coach(pack_id, body)
