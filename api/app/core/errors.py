from http import HTTPStatus
from typing import Any

from fastapi import FastAPI, Request
from fastapi.exceptions import RequestValidationError
from fastapi.responses import JSONResponse
from starlette.exceptions import HTTPException

from app.core.audit import AuditEntry, Outcome, Severity, record_alone
from app.core.context import request_context
from app.core.error_schemas import ErrorBody, ErrorDetail, ErrorResponse
from app.core.exceptions import (
    AppError,
    ConflictError,
    InvalidValueError,
    NotFoundError,
    PermissionDeniedError,
    RateLimitedError,
    UnauthenticatedError,
)
from app.core.middleware import response_headers

STATUS_BY_ERROR: dict[type[AppError], HTTPStatus] = {
    NotFoundError: HTTPStatus.NOT_FOUND,
    ConflictError: HTTPStatus.CONFLICT,
    UnauthenticatedError: HTTPStatus.UNAUTHORIZED,
    PermissionDeniedError: HTTPStatus.FORBIDDEN,
    InvalidValueError: HTTPStatus.UNPROCESSABLE_ENTITY,
    RateLimitedError: HTTPStatus.TOO_MANY_REQUESTS,
}

COMMON_RESPONSES: dict[int | str, dict[str, Any]] = {
    422: {"model": ErrorResponse, "description": "Invalid values"},
    500: {"model": ErrorResponse, "description": "Unexpected error"},
}


def add_error_handlers(app: FastAPI) -> None:
    """Turn every exception into the one error shape."""
    app.add_exception_handler(AppError, _handle_app_error)
    app.add_exception_handler(RequestValidationError, _handle_validation_error)
    app.add_exception_handler(HTTPException, _handle_http_error)
    app.add_exception_handler(Exception, _handle_unexpected_error)


async def _handle_app_error(_: Request, error: AppError) -> JSONResponse:
    if isinstance(error, PermissionDeniedError):
        await record_alone(
            AuditEntry(
                action="access.denied",
                outcome=Outcome.DENIED,
                severity=Severity.WARNING,
                reason=error.permission,
            )
        )
    status = next(status for kind, status in STATUS_BY_ERROR.items() if isinstance(error, kind))
    headers = {"WWW-Authenticate": "Bearer"} if status == HTTPStatus.UNAUTHORIZED else {}
    body = ErrorBody(code=error.code, message=error.message)
    if isinstance(error, InvalidValueError):
        body.details = [ErrorDetail(field=error.field, issue=error.message)]
    return _respond(status, body, headers)


async def _handle_validation_error(_: Request, error: RequestValidationError) -> JSONResponse:
    issues = error.errors()
    if any(issue["type"] == "json_invalid" for issue in issues):
        body = ErrorBody(code="malformed_request", message="The request is not valid JSON.")
        return _respond(HTTPStatus.BAD_REQUEST, body)
    details = [
        ErrorDetail(field=".".join(str(part) for part in issue["loc"][1:]), issue=issue["msg"])
        for issue in issues
    ]
    body = ErrorBody(code="invalid_request", message="Some values are invalid.", details=details)
    return _respond(HTTPStatus.UNPROCESSABLE_ENTITY, body)


async def _handle_http_error(_: Request, error: HTTPException) -> JSONResponse:
    status = HTTPStatus(error.status_code)
    body = ErrorBody(code=status.name.lower(), message=f"{status.phrase}.")
    return _respond(status, body, error.headers)


async def _handle_unexpected_error(_: Request, __: Exception) -> JSONResponse:
    # Starlette raises the exception again after this response, and uvicorn logs it
    body = ErrorBody(code="internal_error", message="Something went wrong. Please try again.")
    return _respond(HTTPStatus.INTERNAL_SERVER_ERROR, body)


def _respond(status: HTTPStatus, body: ErrorBody, headers: Any = None) -> JSONResponse:
    context = request_context.get()
    if context:
        body.request_id = str(context.request_id)
    return JSONResponse(
        ErrorResponse(error=body).model_dump(exclude_none=True),
        status_code=status,
        # An unexpected error's response does not pass through the middleware that adds these
        headers={**(headers or {}), **(response_headers(context) if context else {})},
    )
