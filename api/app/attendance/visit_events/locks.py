from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession


async def lock_numbers(session: AsyncSession, *contact_numbers: str) -> None:
    """Hold these contact numbers until the transaction ends.

    Every service locks the number, then reads its visits, then writes: the database itself
    cannot refuse a second open visit. Sorted, so two transactions never wait for each other.
    """
    for number in sorted(set(contact_numbers)):
        key = func.hashtextextended(f"visit:{number}", 0)
        await session.execute(select(func.pg_advisory_xact_lock(key)))


async def lock_payment(session: AsyncSession, payment_id: str) -> None:
    """Hold a day pass until the transaction ends. Taken after the numbers, never before."""
    key = func.hashtextextended(f"day_pass:{payment_id}", 0)
    await session.execute(select(func.pg_advisory_xact_lock(key)))
