from http import HTTPStatus
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query, Response

from app.core.pagination import Page
from app.core.security import RequireRole, Role

from .._responses import error_responses
from .dependencies import MemberServiceDep, RegistrationServiceDep
from .schemas import (
    MemberCreate,
    MemberListItem,
    MemberListParams,
    MemberRead,
    MemberRegistered,
    MemberUpdate,
)

router = APIRouter(
    prefix="/members", tags=["members"], responses=error_responses(HTTPStatus.UNAUTHORIZED)
)

STAFF_ONLY = [Depends(RequireRole(Role.STAFF, Role.ADMIN))]


@router.get(
    "",
    response_model=Page[MemberListItem],
    summary="Find members by name, contact or account number, and status",
    dependencies=STAFF_ONLY,
    responses=error_responses(HTTPStatus.FORBIDDEN),
)
async def list_members(
    params: Annotated[MemberListParams, Query()], service: MemberServiceDep
) -> Page[MemberListItem]:
    return await service.list(params)


@router.post(
    "",
    status_code=HTTPStatus.CREATED,
    response_model=MemberRegistered,
    summary="Register a member with their membership and payment",
    dependencies=STAFF_ONLY,
    responses=error_responses(HTTPStatus.FORBIDDEN, HTTPStatus.NOT_FOUND, HTTPStatus.CONFLICT),
)
async def register_member(
    new: MemberCreate, response: Response, service: RegistrationServiceDep
) -> MemberRegistered:
    member = await service.register(new)
    response.headers["Location"] = f"/api/v1/members/{member.id}"
    return member


@router.get(
    "/{member_id}",
    response_model=MemberRead,
    summary="Read a member: Staff, Admin, or your own",
    responses=error_responses(HTTPStatus.NOT_FOUND),
)
async def read_member(member_id: UUID, service: MemberServiceDep) -> MemberRead:
    return await service.read(member_id)


@router.patch(
    "/{member_id}",
    response_model=MemberRead,
    summary="Edit a member's details",
    dependencies=STAFF_ONLY,
    responses=error_responses(HTTPStatus.FORBIDDEN, HTTPStatus.NOT_FOUND, HTTPStatus.CONFLICT),
)
async def update_member(
    member_id: UUID, change: MemberUpdate, service: MemberServiceDep
) -> MemberRead:
    return await service.update(member_id, change)
