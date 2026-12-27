from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.exceptions import NotFoundError

from ..models import MessengerConnection

TARGET = "messenger_connections"


async def lock_connection(session: AsyncSession) -> MessengerConnection | None:
    """Return the one row, locked until the transaction ends, or None before the first Page."""
    return await session.scalar(select(MessengerConnection).with_for_update())


async def require_connection(session: AsyncSession) -> MessengerConnection:
    """Return the one row, locked. Raises `NotFoundError` before the first Page."""
    if (connection := await lock_connection(session)) is None:
        raise not_connected()
    return connection


def not_connected() -> NotFoundError:
    return NotFoundError("messenger_not_connected", "No Facebook Page is connected.")
