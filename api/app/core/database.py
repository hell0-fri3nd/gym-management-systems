from collections.abc import AsyncIterator
from functools import cache
from typing import Annotated

from fastapi import Depends
from sqlalchemy import URL, make_url
from sqlalchemy.ext.asyncio import (
    AsyncEngine,
    AsyncSession,
    async_sessionmaker,
    create_async_engine,
)

from app.core.config import get_settings


def to_asyncpg_url(database_url: str) -> URL:
    """Return the URL for asyncpg, from the `postgresql://` form that hosts such as Neon give.

    asyncpg calls `sslmode` `ssl`, and refuses `channel_binding`.
    """
    url = make_url(database_url).set(drivername="postgresql+asyncpg")
    ssl_mode = url.query.get("sslmode")
    url = url.difference_update_query(["sslmode", "channel_binding"])
    return url.update_query_dict({"ssl": ssl_mode}) if ssl_mode else url


@cache
def get_engine() -> AsyncEngine:
    """Return the one engine, connected on first use."""
    return create_async_engine(
        to_asyncpg_url(get_settings().database_url.get_secret_value()),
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
