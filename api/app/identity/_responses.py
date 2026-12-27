from http import HTTPStatus
from typing import Any

from app.core.error_schemas import ErrorResponse


def error_responses(*statuses: HTTPStatus) -> dict[int | str, dict[str, Any]]:
    """Document an endpoint's errors in OpenAPI, all in the one error shape."""
    return {
        status.value: {"model": ErrorResponse, "description": status.phrase}
        for status in statuses
    }
