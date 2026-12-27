import asyncio
from logging.config import fileConfig

from sqlalchemy import Connection

from alembic import context
from app.core.database import get_engine

# Import every resource's models here, so autogenerate sees their tables
from app.attendance.guests import models as _guests  # noqa: F401
from app.attendance.opening_hours import models as _opening_hours  # noqa: F401
from app.billing.coaching_packs import models as _coaching_packs  # noqa: F401
from app.billing.memberships import models as _memberships  # noqa: F401
from app.billing.packages import models as _packages  # noqa: F401
from app.billing.payments import models as _payments  # noqa: F401
from app.coaching.coaches import models as _coaches  # noqa: F401
from app.coaching.coaching_sessions import models as _coaching_sessions  # noqa: F401
from app.core.models import Base
from app.identity.body_measurements import models as _body_measurements  # noqa: F401
from app.identity.users import models as _users  # noqa: F401
from app.messenger.connections import models as _connections  # noqa: F401
from app.messenger.conversations import models as _conversations  # noqa: F401
from app.notifications.notifications import models as _notifications  # noqa: F401
from app.notifications.push_subscriptions import models as _push_subscriptions  # noqa: F401
from app.notifications.reminder_settings import models as _reminder_settings  # noqa: F401

if context.config.config_file_name is not None:
    fileConfig(context.config.config_file_name)

target_metadata = Base.metadata


def run_migrations_offline() -> None:
    context.configure(
        url=get_engine().url,
        target_metadata=target_metadata,
        include_schemas=True,
        literal_binds=True,
        dialect_opts={"paramstyle": "named"},
    )
    with context.begin_transaction():
        context.run_migrations()


def run_migrations(connection: Connection) -> None:
    context.configure(
        connection=connection, target_metadata=target_metadata, include_schemas=True
    )
    with context.begin_transaction():
        context.run_migrations()


async def run_migrations_online() -> None:
    engine = get_engine()
    async with engine.connect() as connection:
        await connection.run_sync(run_migrations)
    await engine.dispose()


if context.is_offline_mode():
    run_migrations_offline()
else:
    asyncio.run(run_migrations_online())
