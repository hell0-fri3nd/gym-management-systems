from fastapi import APIRouter

from .connections import router as connections_router
from .conversations import router as conversations_router
from .webhook import router as webhook_router

ROUTERS: list[APIRouter] = [connections_router, conversations_router, webhook_router]
