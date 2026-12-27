from http import HTTPStatus
from typing import Annotated
from uuid import UUID

from fastapi import APIRouter, Depends, Query, Response

from app.core.pagination import Page
from app.core.security import RequireRole, Role

from .._responses import error_responses
from .dependencies import PackageManagementServiceDep, PackageServiceDep
from .schemas import (
    PackageCreate,
    PackageListItem,
    PackageListParams,
    PackageRead,
    PackageUpdate,
)

router = APIRouter(prefix="/packages", tags=["packages"])
admin_only = [Depends(RequireRole(Role.ADMIN))]


@router.get(
    "",
    response_model=Page[PackageListItem],
    summary="List packages; only Staff and Admins see hidden ones",
    responses=error_responses(),
)
async def list_packages(
    params: Annotated[PackageListParams, Query()], service: PackageServiceDep
) -> Page[PackageListItem]:
    return await service.list(params)


@router.get(
    "/{package_id}",
    response_model=PackageRead,
    summary="Read one package",
    responses=error_responses(HTTPStatus.NOT_FOUND),
)
async def read_package(package_id: UUID, service: PackageServiceDep) -> PackageRead:
    return await service.get(package_id)


@router.post(
    "",
    response_model=PackageRead,
    status_code=HTTPStatus.CREATED,
    summary="Add a package, with the Admin's password",
    dependencies=admin_only,
    responses=error_responses(
        HTTPStatus.FORBIDDEN, HTTPStatus.CONFLICT, HTTPStatus.TOO_MANY_REQUESTS
    ),
)
async def create_package(
    body: PackageCreate, service: PackageManagementServiceDep, response: Response
) -> PackageRead:
    package = await service.create(body)
    response.headers["Location"] = f"/api/v1/packages/{package.id}"
    return package


@router.patch(
    "/{package_id}",
    response_model=PackageRead,
    summary="Change or hide a package, with the Admin's password",
    dependencies=admin_only,
    responses=error_responses(
        HTTPStatus.FORBIDDEN,
        HTTPStatus.NOT_FOUND,
        HTTPStatus.CONFLICT,
        HTTPStatus.TOO_MANY_REQUESTS,
    ),
)
async def update_package(
    package_id: UUID, body: PackageUpdate, service: PackageManagementServiceDep
) -> PackageRead:
    return await service.update(package_id, body)
