from http import HTTPStatus

from fastapi import Depends

from app.core.security import RequireRole, Role

from ..._responses import error_responses

desk_only = [Depends(RequireRole(Role.STAFF, Role.ADMIN))]
sale_errors = error_responses(
    HTTPStatus.FORBIDDEN,
    HTTPStatus.NOT_FOUND,
    HTTPStatus.CONFLICT,
    HTTPStatus.TOO_MANY_REQUESTS,
)
