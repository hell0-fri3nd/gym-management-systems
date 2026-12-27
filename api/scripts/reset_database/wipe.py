from sqlalchemy import text
from sqlalchemy.ext.asyncio import AsyncSession

LIST_SCHEMAS = text(
    "SELECT quote_ident(nspname) FROM pg_namespace "
    "WHERE nspname !~ '^pg_' AND nspname <> 'information_schema'"
)


async def drop_everything(session: AsyncSession) -> None:
    """Drop every schema, with its tables and extensions, and leave an empty `public`.

    One transaction: when a lock is not free in 10 seconds, nothing is dropped.
    """
    await session.execute(text("SET LOCAL lock_timeout = '10s'"))
    for schema in (await session.scalars(LIST_SCHEMAS)).all():
        await session.execute(text(f"DROP SCHEMA {schema} CASCADE"))
    await session.execute(text("CREATE SCHEMA public"))
    await session.commit()
