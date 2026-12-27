from fastapi import APIRouter

from .accounts import router as accounts_router
from .me import router as me_router

# /users/me comes first, so /users/{user_id} never takes it
router = APIRouter()
router.include_router(me_router)
router.include_router(accounts_router)

__all__ = ["router"]
