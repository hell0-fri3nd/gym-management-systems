from http import HTTPStatus
from typing import Any

from app.core.error_schemas import ErrorResponse


def error_responses(*statuses: HTTPStatus) -> dict[int | str, dict[str, Any]]:
    """Describe an endpoint's errors in OpenAPI. Every endpoint here needs an access token."""
    return {
        int(status): {"model": ErrorResponse, "description": status.phrase}
        for status in (HTTPStatus.UNAUTHORIZED, *statuses)
    }
