import asyncio
from collections.abc import AsyncIterator
from uuid import UUID

from fastapi.sse import format_sse_event

from .feed import VisitFeed

# A stream outlives the token that opened it, so it ends and the browser opens it again
LONGEST_STREAM_SECONDS = 300
PING_SECONDS = 15

# It says only that something changed: the page reads the visits again, with its own permission
CHANGED = format_sse_event(event="changed", data_str="{}", retry=3000)
PING = format_sse_event(comment="ping")


async def stream_changes(feed: VisitFeed, visit_id: UUID | None = None) -> AsyncIterator[bytes]:
    """Yield an event when a visit changes: any visit, or only the one given.

    The first comes at once, for what changed before the stream was open.
    """
    async with feed.watch() as changes:
        yield CHANGED
        clock = asyncio.get_running_loop()
        ends_at = clock.time() + LONGEST_STREAM_SECONDS
        while (left := ends_at - clock.time()) > 0:
            try:
                changed = await asyncio.wait_for(changes.get(), min(left, PING_SECONDS))
            except TimeoutError:
                yield PING
                continue
            if changed is None:
                return
            if visit_id is None or changed == str(visit_id):
                yield CHANGED
