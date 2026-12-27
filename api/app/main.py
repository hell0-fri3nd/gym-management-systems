from collections.abc import AsyncIterator
from contextlib import asynccontextmanager

from fastapi import APIRouter, FastAPI

from app import (
    attendance,
    billing,
    calculators,
    coaching,
    identity,
    messenger,
    notifications,
    reports,
)
from app.core.config import get_settings, get_version
from app.core.database import get_engine
from app.core.errors import COMMON_RESPONSES, add_error_handlers
from app.core.health import router as health_router
from app.core.logs import configure_logging
from app.core.middleware import BodyLimitMiddleware, RequestContextMiddleware

ROUTERS: list[APIRouter] = [
    health_router,
    *identity.ROUTERS,
    *billing.ROUTERS,
    *attendance.ROUTERS,
    *coaching.ROUTERS,
    *notifications.ROUTERS,
    *messenger.ROUTERS,
    *calculators.ROUTERS,
    *reports.ROUTERS,
]


@asynccontextmanager
async def lifespan(_: FastAPI) -> AsyncIterator[None]:
    yield
    await get_engine().dispose()


def create_app() -> FastAPI:
    """Build the application: middleware, error handlers and every router under /api/v1."""
    configure_logging()
    is_development = get_settings().is_development
    app = FastAPI(
        title="Gym Management System API",
        version=get_version(),
        lifespan=lifespan,
        responses=COMMON_RESPONSES,
        docs_url="/docs" if is_development else None,
        redoc_url="/redoc" if is_development else None,
        openapi_url="/openapi.json" if is_development else None,
    )
    # The last one added runs first
    app.add_middleware(BodyLimitMiddleware)
    app.add_middleware(RequestContextMiddleware)
    add_error_handlers(app)
    for router in ROUTERS:
        app.include_router(router, prefix="/api/v1")
    return app


app = create_app()
