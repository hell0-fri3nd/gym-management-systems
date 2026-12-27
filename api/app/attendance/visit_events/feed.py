import asyncio
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from functools import cache
from typing import Annotated, Any

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncConnection

from app.core.database import get_engine
from app.core.exceptions import RateLimitedError

from .announcement import CHANNEL

MAX_WATCHERS = 200

# The id of a visit that changed, or None when the feed ends
type Changes = asyncio.Queue[str | None]


class VisitFeed:
    """Hands the visit changes PostgreSQL announces to every open stream of this process.

    All streams share one database connection, opened for the first of them.
    """

    def __init__(self, max_watchers: int = MAX_WATCHERS) -> None:
        self.max_watchers = max_watchers
        self._watchers: set[Changes] = set()
        self._connection: AsyncConnection | None = None
        self._lock = asyncio.Lock()

    def refuse_when_full(self) -> None:
        """Raise `RateLimitedError` when too many streams are open."""
        if len(self._watchers) >= self.max_watchers:
            raise RateLimitedError

    @asynccontextmanager
    async def watch(self) -> AsyncIterator[Changes]:
        """Yield a queue of the visits that change from now on."""
        await self._listen()
        changes: Changes = asyncio.Queue()
        self._watchers.add(changes)
        try:
            yield changes
        finally:
            self._watchers.discard(changes)

    def publish(self, visit_id: str | None) -> None:
        """Pass a change on to every stream."""
        for changes in self._watchers:
            changes.put_nowait(visit_id)

    def end(self, *_: Any) -> None:
        """End every stream. Browsers connect again, and that opens a new connection."""
        self._connection = None
        self.publish(None)

    async def _listen(self) -> None:
        async with self._lock:
            if self._connection is not None:
                return
            connection = await get_engine().connect()
            driver = (await connection.get_raw_connection()).driver_connection
            driver.add_termination_listener(self.end)
            await driver.add_listener(CHANNEL, lambda *message: self.publish(message[-1]))
            self._connection = connection


@cache
def get_visit_feed() -> VisitFeed:
    """Return this process's one feed."""
    return VisitFeed()


VisitFeedDep = Annotated[VisitFeed, Depends(get_visit_feed)]
