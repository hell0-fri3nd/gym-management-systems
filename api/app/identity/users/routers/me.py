from http import HTTPStatus
from typing import Annotated

from fastapi import APIRouter, Query

from app.core.pagination import Page, PageParams

from ..._responses import error_responses
from ..dependencies import (
    OwnPasswordServiceDep,
    OwnPinServiceDep,
    OwnProfileServiceDep,
    OwnSessionListServiceDep,
    SessionEndingServiceDep,
)
from ..schemas import (
    PasswordChange,
    PinChange,
    ProfileRead,
    ProfileUpdate,
    SessionRead,
    TokenPairRead,
)

router = APIRouter(
    prefix="/users/me", tags=["users"], responses=error_responses(HTTPStatus.UNAUTHORIZED)
)


@router.get(
    "",
    response_model=ProfileRead,
    summary="Read your profile",
    responses=error_responses(HTTPStatus.NOT_FOUND),
)
async def read_profile(service: OwnProfileServiceDep) -> ProfileRead:
    return await service.read()


@router.patch(
    "",
    response_model=ProfileRead,
    summary="Edit your profile",
    responses=error_responses(HTTPStatus.NOT_FOUND, HTTPStatus.CONFLICT),
)
async def update_profile(change: ProfileUpdate, service: OwnProfileServiceDep) -> ProfileRead:
    return await service.update(change)


@router.patch(
    "/password",
    response_model=TokenPairRead,
    summary="Change your password, and sign out everywhere else",
    responses=error_responses(HTTPStatus.CONFLICT, HTTPStatus.TOO_MANY_REQUESTS),
)
async def change_password(
    change: PasswordChange, service: OwnPasswordServiceDep
) -> TokenPairRead:
    return await service.change(change)


@router.patch(
    "/pin",
    status_code=HTTPStatus.NO_CONTENT,
    response_model=None,
    summary="Set or change your PIN",
    responses=error_responses(HTTPStatus.NOT_FOUND, HTTPStatus.TOO_MANY_REQUESTS),
)
async def change_pin(change: PinChange, service: OwnPinServiceDep) -> None:
    await service.change(change)


@router.get(
    "/sessions", response_model=Page[SessionRead], summary="List where you signed in"
)
async def list_sessions(
    params: Annotated[PageParams, Query()], service: OwnSessionListServiceDep
) -> Page[SessionRead]:
    return await service.list(params)


@router.delete(
    "/sessions", response_model=TokenPairRead, summary="Sign out everywhere else"
)
async def end_other_sessions(service: SessionEndingServiceDep) -> TokenPairRead:
    return await service.end_others()
