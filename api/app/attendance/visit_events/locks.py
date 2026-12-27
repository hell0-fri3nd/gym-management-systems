from sqlalchemy import func, select
from sqlalchemy.ext.asyncio import AsyncSession


async def lock_contacts(session: AsyncSession, *contacts: str | None) -> None:
    """Hold these emails and contact numbers until the transaction ends. None is skipped.

    Every service locks both, then reads the visits, then writes: the database itself cannot
    refuse a second open visit. Sorted, so two transactions never wait for each other.
    """
    for contact in sorted({contact for contact in contacts if contact}):
        key = func.hashtextextended(f"visit:{contact}", 0)
        await session.execute(select(func.pg_advisory_xact_lock(key)))


async def lock_payment(session: AsyncSession, payment_id: str) -> None:
    """Hold a day pass until the transaction ends. Taken after the contacts, never before."""
    key = func.hashtextextended(f"day_pass:{payment_id}", 0)
    await session.execute(select(func.pg_advisory_xact_lock(key)))
