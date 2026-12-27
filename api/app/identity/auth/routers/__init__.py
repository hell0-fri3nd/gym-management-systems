from fastapi import APIRouter

from .passwords import router as passwords_router
from .sessions import router as sessions_router

router = APIRouter()
router.include_router(sessions_router)
router.include_router(passwords_router)

__all__ = ["router"]
