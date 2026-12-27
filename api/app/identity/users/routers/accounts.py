from http import HTTPStatus
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query, Response

from app.core.pagination import Page
from app.core.security import RequireRole, Role

from ..._responses import error_responses
from ..dependencies import (
    AccountChangeServiceDep,
    AccountCreationServiceDep,
    AccountReadServiceDep,
    PinResetServiceDep,
)
from ..schemas import (
    AccountCreate,
    AccountCreated,
    AccountListParams,
    AccountRead,
    AccountUpdate,
)

router = APIRouter(
    prefix="/users",
    tags=["users"],
    dependencies=[Depends(RequireRole(Role.ADMIN))],
    responses=error_responses(HTTPStatus.UNAUTHORIZED, HTTPStatus.FORBIDDEN),
)


@router.get("", response_model=Page[AccountRead], summary="List accounts")
async def list_accounts(
    params: Annotated[AccountListParams, Query()], service: AccountReadServiceDep
) -> Page[AccountRead]:
    return await service.list(params)


@router.post(
    "",
    status_code=HTTPStatus.CREATED,
    response_model=AccountCreated,
    summary="Create a Staff, Coach or Admin account and text its set-password link",
    responses=error_responses(HTTPStatus.CONFLICT),
)
async def create_account(
    new: AccountCreate, response: Response, service: AccountCreationServiceDep
) -> AccountCreated:
    account = await service.create(new)
    response.headers["Location"] = f"/api/v1/users/{account.id}"
    return account


@router.get(
    "/{user_id}",
    response_model=AccountRead,
    summary="Read an account",
    responses=error_responses(HTTPStatus.NOT_FOUND),
)
async def read_account(user_id: UUID, service: AccountReadServiceDep) -> AccountRead:
    return await service.read(user_id)


@router.patch(
    "/{user_id}",
    response_model=AccountRead,
    summary="Edit an account, its roles, or turn it off",
    responses=error_responses(HTTPStatus.NOT_FOUND, HTTPStatus.CONFLICT),
)
async def update_account(
    user_id: UUID, change: AccountUpdate, service: AccountChangeServiceDep
) -> AccountRead:
    return await service.update(user_id, change)


@router.post(
    "/{user_id}/reset-pin",
    response_model=AccountRead,
    summary="Remove a forgotten PIN",
    responses=error_responses(HTTPStatus.NOT_FOUND),
)
async def reset_pin(user_id: UUID, service: PinResetServiceDep) -> AccountRead:
    return await service.reset(user_id)
