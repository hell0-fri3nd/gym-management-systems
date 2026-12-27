from fastapi import APIRouter

from .calculations import router as calculations_router

ROUTERS: list[APIRouter] = [calculations_router]
