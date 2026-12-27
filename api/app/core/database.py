from collections.abc import AsyncIterator
from functools import cache
from typing import Annotated

from fastapi import Depends
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings


@cache
def get_engine() -> AsyncEngine:
    """Return the one engine, connected on first use."""
    return create_async_engine(
        get_settings().database_url.get_secret_value(),
        pool_pre_ping=True,
        # INET columns are read as text, as the models declare them
        native_inet_types=False,
        hide_parameters=True,
    )


@cache
def get_sessionmaker() -> async_sessionmaker[AsyncSession]:
    """Return the session factory. Requests use `SessionDep`; jobs open their own session."""
    return async_sessionmaker(get_engine(), expire_on_commit=False)


async def get_session() -> AsyncIterator[AsyncSession]:
    """Yield the request's session. What the service did not commit is rolled back."""
    async with get_sessionmaker()() as session:
        yield session


SessionDep = Annotated[AsyncSession, Depends(get_session)]
