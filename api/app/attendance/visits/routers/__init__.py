from fastapi import APIRouter

from app.core.error_schemas import ErrorResponse

from .desk import router as desk_router
from .own import router as own_router
from .reading import router as reading_router
from .watching import router as watching_router

router = APIRouter(
    tags=["visits"],
    responses={
        401: {"model": ErrorResponse, "description": "Not signed in"},
        403: {"model": ErrorResponse, "description": "Not allowed for this role"},
    },
)
router.include_router(reading_router)
# Before the desk, so /visits/{visit_id} never takes /visits/current
router.include_router(own_router)
router.include_router(desk_router)
router.include_router(watching_router)

__all__ = ["router"]
