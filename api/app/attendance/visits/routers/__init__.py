from fastapi import APIRouter

from app.core.error_schemas import ErrorResponse

from .desk import router as desk_router
from .reading import router as reading_router

router = APIRouter(
    tags=["visits"],
    responses={
        401: {"model": ErrorResponse, "description": "Not signed in"},
        403: {"model": ErrorResponse, "description": "Not allowed for this role"},
    },
)
router.include_router(reading_router)
router.include_router(desk_router)

__all__ = ["router"]
