from sqlalchemy import select
from sqlalchemy.dialects.postgresql import insert
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.audit import AuditEntry, record

from ..models import ReminderSetting
from ..placeholders import DEFAULT_MESSAGE

TARGET = "reminder_settings"


async def lock_or_create(session: AsyncSession) -> ReminderSetting:
    """Return the one row, created with the defaults on first use. Does not commit."""
    # The unique index on (true) lets only one of two first requests insert
    create = (
        insert(ReminderSetting)
        .values(message=DEFAULT_MESSAGE)
        .on_conflict_do_nothing()
        .returning(ReminderSetting.id)
    )
    statement = select(ReminderSetting).with_for_update()
    if (setting := await session.scalar(statement)) is not None:
        return setting
    if created_id := await session.scalar(create):
        entry = AuditEntry(
            action="reminder_settings.create", target_type=TARGET, target_id=created_id
        )
        record(session, entry)
    return (await session.scalars(statement)).one()
