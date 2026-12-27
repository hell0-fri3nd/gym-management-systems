from fastapi import APIRouter

from .audit_events import router as audit_events_router
from .reports import router as reports_router

ROUTERS: list[APIRouter] = [audit_events_router, reports_router]
