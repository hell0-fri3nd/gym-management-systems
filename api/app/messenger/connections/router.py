from typing import Any

from fastapi import APIRouter, Depends, Response, status

from app.core.error_schemas import ErrorResponse
from app.core.security import RequireRole, Role

from .dependencies import (
    AssistantTestServiceDep,
    MessengerConnectionServiceDep,
    PageConnectionServiceDep,
)
from .schemas import (
    AssistantTestCreate,
    AssistantTestRead,
    MessengerConnectionCreate,
    MessengerConnectionDelete,
    MessengerConnectionRead,
    MessengerConnectionUpdate,
)

NOT_CONNECTED: dict[int | str, dict[str, Any]] = {
    404: {"model": ErrorResponse, "description": "No Page is connected"}
}

router = APIRouter(
    prefix="/messenger/connection",
    tags=["messenger-connection"],
    dependencies=[Depends(RequireRole(Role.ADMIN))],
    responses={
        401: {"model": ErrorResponse, "description": "Not signed in"},
        403: {"model": ErrorResponse, "description": "Not an Admin"},
    },
)


@router.get(
    "",
    response_model=MessengerConnectionRead,
    summary="Read the Page and the assistant's settings",
    responses=NOT_CONNECTED,
)
async def read_connection(service: MessengerConnectionServiceDep) -> MessengerConnectionRead:
    return await service.read()


@router.post(
    "",
    status_code=status.HTTP_201_CREATED,
    response_model=MessengerConnectionRead,
    summary="Connect the gym's Facebook Page",
    responses={409: {"model": ErrorResponse, "description": "A Page is connected already"}},
)
async def connect_page(
    data: MessengerConnectionCreate, service: PageConnectionServiceDep, response: Response
) -> MessengerConnectionRead:
    response.headers["Location"] = "/api/v1/messenger/connection"
    return await service.connect(data)


@router.patch(
    "",
    response_model=MessengerConnectionRead,
    summary="Change the assistant's settings, or turn it on or off",
    responses=NOT_CONNECTED
    | {409: {"model": ErrorResponse, "description": "Not connected or tested yet"}},
)
async def update_connection(
    data: MessengerConnectionUpdate, service: MessengerConnectionServiceDep
) -> MessengerConnectionRead:
    return await service.update(data)


# The password is in the body, like every other one: headers and query strings end up in logs
@router.delete(
    "",
    status_code=status.HTTP_204_NO_CONTENT,
    response_model=None,
    summary="Disconnect the Page, with your password",
    responses=NOT_CONNECTED
    | {429: {"model": ErrorResponse, "description": "Too many wrong passwords"}},
)
async def disconnect_page(
    data: MessengerConnectionDelete, service: PageConnectionServiceDep
) -> None:
    await service.disconnect(data)


@router.post(
    "/test",
    response_model=AssistantTestRead,
    summary="See what the assistant would answer",
    responses=NOT_CONNECTED,
)
async def run_assistant_test(
    data: AssistantTestCreate, service: AssistantTestServiceDep
) -> AssistantTestRead:
    return await service.run(data)
