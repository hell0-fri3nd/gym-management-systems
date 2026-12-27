from fastapi import APIRouter

from .notifications import router as notifications_router
from .push_subscriptions import router as push_subscriptions_router
from .reminder_settings import router as reminder_settings_router
from .reminders import router as reminders_router

ROUTERS: list[APIRouter] = [
    notifications_router,
    push_subscriptions_router,
    reminder_settings_router,
    reminders_router,
]
