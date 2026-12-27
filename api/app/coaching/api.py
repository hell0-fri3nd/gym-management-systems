from fastapi import APIRouter

from .coaches import router as coaches_router
from .coaching_sessions import router as coaching_sessions_router

ROUTERS: list[APIRouter] = [
    coaches_router,
    coaching_sessions_router,
]
