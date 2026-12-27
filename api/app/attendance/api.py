from fastapi import APIRouter

from .gym_qr import router as gym_qr_router
from .gym_status import router as gym_status_router
from .opening_hours import router as opening_hours_router
from .public_visits import router as public_visits_router
from .visits import router as visits_router

ROUTERS: list[APIRouter] = [
    visits_router,
    public_visits_router,
    gym_qr_router,
    gym_status_router,
    opening_hours_router,
]
