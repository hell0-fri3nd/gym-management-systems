from fastapi import APIRouter

from .auth import router as auth_router
from .body_measurements import router as body_measurements_router
from .members import router as members_router
from .users import router as users_router

# Body measurements come before users, so /users/{id} never takes /users/me/body-measurement
ROUTERS: list[APIRouter] = [
    auth_router,
    body_measurements_router,
    users_router,
    members_router,
]
