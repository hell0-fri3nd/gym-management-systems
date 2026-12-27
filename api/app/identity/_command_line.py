import asyncio
from collections.abc import AsyncIterator, Awaitable, Callable
from contextlib import asynccontextmanager
from getpass import getpass
from typing import Any

from pydantic import SecretStr, TypeAdapter, ValidationError
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.database import get_engine, get_sessionmaker
from app.core.exceptions import AppError
from app.identity.users import NewPassword, PinCode, refuse_common_password


def ask(question: str, kind: Any) -> Any:
    """Ask until the answer is valid for the type."""
    while True:
        try:
            return TypeAdapter(kind).validate_python(input(f"{question}: ").strip())
        except ValidationError as error:
            _explain(error)


def ask_password(question: str) -> SecretStr:
    """Ask twice for a password, not shown, under the same rules as any password."""
    while True:
        password = _ask_secret(question, NewPassword)
        try:
            refuse_common_password(password, "password")
        except AppError as error:
            print(error.message)
        else:
            return password


def ask_pin(question: str) -> SecretStr:
    """Ask twice for a 6-digit PIN, not shown."""
    return _ask_secret(question, PinCode)


@asynccontextmanager
async def open_session() -> AsyncIterator[AsyncSession]:
    """Yield a session, and close every connection after it."""
    try:
        async with get_sessionmaker()() as session:
            yield session
    finally:
        await get_engine().dispose()


def run(command: Callable[[], Awaitable[None]]) -> None:
    """Run the command. One it refuses ends with the reason, not with a stack trace."""

    async def run_command() -> None:
        await command()

    try:
        asyncio.run(run_command())
    except AppError as error:
        raise SystemExit(error.message) from None


def _ask_secret(question: str, kind: Any) -> SecretStr:
    while True:
        try:
            secret = TypeAdapter(kind).validate_python(getpass(f"{question}: "))
        except ValidationError as error:
            _explain(error)
            continue
        if getpass("The same again: ") == secret.get_secret_value():
            return secret
        print("The two are not the same.")


def _explain(error: ValidationError) -> None:
    # Only the message: the whole error repeats what was typed
    print(error.errors(include_input=False, include_url=False)[0]["msg"])
