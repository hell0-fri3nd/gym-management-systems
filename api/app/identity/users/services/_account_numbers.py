from sqlalchemy import Sequence, select
from sqlalchemy.ext.asyncio import AsyncSession

_numbers = Sequence("users_account_number_seq", schema="identity")


async def next_account_number(session: AsyncSession) -> str:
    """Return the next `GYM-00000`. A number whose transaction fails is never used again."""
    number = await session.scalar(select(_numbers.next_value()))
    return f"GYM-{number:05d}"
