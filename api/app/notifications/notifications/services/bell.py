from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import ColumnElement, func, select, update

from app.core.audit import AuditEntry, record
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.exceptions import InvalidValueError, NotFoundError
from app.core.pagination import PageParams
from app.core.security import CurrentUser

from ..models import Notification
from ..schemas import NotificationPage, NotificationRead, NotificationsMarked
from .renewals import RenewalNotices

SORTS = {
    None: Notification.created_at.desc(),
    "-created_at": Notification.created_at.desc(),
    "created_at": Notification.created_at.asc(),
}


class NotificationService:
    """The bell: list a person's notices, mark them read and dismiss them."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        renewals: Annotated[RenewalNotices, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.renewals = renewals

    async def list_own(self, params: PageParams) -> NotificationPage:
        """Return a page of the signed-in person's bell. Raises `InvalidValueError` for a sort."""
        if params.sort not in SORTS:
            raise InvalidValueError("invalid_sort", "Sort by created_at or -created_at.", "sort")
        statement = (
            select(Notification)
            .where(*self._in_own_bell())
            .order_by(SORTS[params.sort], Notification.id)
            .offset(params.offset)
            .limit(params.size)
        )
        rows = (await self.session.scalars(statement)).all()
        unread = func.count().filter(Notification.read_at.is_(None))
        counts = select(func.count(), unread).where(*self._in_own_bell())
        total, unread_count = (await self.session.execute(counts)).one()
        return NotificationPage(
            items=[NotificationRead.model_validate(row) for row in rows],
            page=params.page,
            size=params.size,
            total=total,
            unread_count=unread_count,
            renewal_notice=await self.renewals.find_open(self.user.id),
        )

    async def mark_all_read(self) -> NotificationsMarked:
        """Mark everything in the person's bell as read."""
        statement = (
            update(Notification)
            .where(*self._in_own_bell(), Notification.read_at.is_(None))
            .values(read_at=utc_now())
            .returning(Notification.id)
            .execution_options(synchronize_session=False)
        )
        marked_count = len((await self.session.scalars(statement)).all())
        if marked_count:
            changes = {"marked_count": marked_count}
            record(self.session, AuditEntry(action="notification.read", changes=changes))
        await self.session.commit()
        return NotificationsMarked(marked_count=marked_count)

    async def dismiss(self, notification_id: UUID) -> None:
        """Close one notice. Raises `NotFoundError` when it is not in the person's bell."""
        statement = select(Notification).where(
            Notification.id == notification_id, *self._in_own_bell()
        )
        if (notification := await self.session.scalar(statement)) is None:
            raise NotFoundError("notification_not_found", "Notification not found.")
        notification.dismissed_at = now = utc_now()
        notification.read_at = notification.read_at or now
        entry = AuditEntry(
            action="notification.dismiss", target_type="notifications", target_id=notification.id
        )
        record(self.session, entry)
        await self.session.commit()

    def _in_own_bell(self) -> tuple[ColumnElement[bool], ...]:
        return (
            Notification.user_id == self.user.id,
            Notification.channel == "app",
            Notification.dismissed_at.is_(None),
        )
