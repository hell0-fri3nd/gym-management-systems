from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Query, status

from app.core.error_schemas import ErrorResponse
from app.core.pagination import PageParams

from .dependencies import NotificationServiceDep
from .schemas import NotificationPage, NotificationsMarked

router = APIRouter(
    prefix="/notifications",
    tags=["notifications"],
    responses={401: {"model": ErrorResponse, "description": "Not signed in"}},
)


@router.get("", response_model=NotificationPage, summary="List your own notifications")
async def list_notifications(
    params: Annotated[PageParams, Query()], service: NotificationServiceDep
) -> NotificationPage:
    return await service.list_own(params)


@router.post("/read", response_model=NotificationsMarked, summary="Mark all of yours as read")
async def mark_notifications_read(service: NotificationServiceDep) -> NotificationsMarked:
    return await service.mark_all_read()


@router.post(
    "/{notification_id}/dismiss",
    status_code=status.HTTP_204_NO_CONTENT,
    response_model=None,
    summary="Close one of your notifications",
    responses={404: {"model": ErrorResponse, "description": "Not in your bell"}},
)
async def dismiss_notification(notification_id: UUID, service: NotificationServiceDep) -> None:
    await service.dismiss(notification_id)
