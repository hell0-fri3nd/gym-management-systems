from fastapi import APIRouter

from .coaching_packs import router as coaching_packs_router
from .memberships import router as memberships_router
from .packages import router as packages_router
from .payments import router as payments_router
from .sales import router as sales_router

ROUTERS: list[APIRouter] = [
    packages_router,
    payments_router,
    sales_router,
    memberships_router,
    coaching_packs_router,
]
