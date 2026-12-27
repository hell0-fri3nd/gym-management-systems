class AppError(Exception):
    """A failure the caller can act on: a stable `code` and a `message` safe to show a user."""

    def __init__(self, code: str, message: str) -> None:
        super().__init__(message)
        self.code = code
        self.message = message


class NotFoundError(AppError):
    """The record does not exist, or this user may not know that it does."""


class ConflictError(AppError):
    """The current state does not allow the action, or the record is a duplicate."""


class UnauthenticatedError(AppError):
    """No valid proof of who is calling."""


class PermissionDeniedError(AppError):
    """The user is known, but may not do this."""

    def __init__(self, permission: str) -> None:
        super().__init__("permission_denied", "You are not allowed to do this.")
        self.permission = permission


class InvalidValueError(AppError):
    """One field is well formed, but a business rule refuses its value."""

    def __init__(self, code: str, message: str, field: str) -> None:
        super().__init__(code, message)
        self.field = field


class RateLimitedError(AppError):
    """Too many tries in a short time."""

    def __init__(self) -> None:
        super().__init__("rate_limited", "Too many tries. Please wait a few minutes.")
