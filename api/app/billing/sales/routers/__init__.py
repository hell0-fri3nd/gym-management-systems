from fastapi import APIRouter

from .coaching_packs import router as coaching_packs_router
from .memberships import router as memberships_router
from .payments import router as payments_router

router = APIRouter()
router.include_router(payments_router)
router.include_router(memberships_router)
router.include_router(coaching_packs_router)

__all__ = ["router"]
