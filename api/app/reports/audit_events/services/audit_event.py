from collections.abc import Iterator, Mapping
from datetime import timedelta
from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy import ColumnElement, func, select

from app.core.clock import at_manila
from app.core.database import SessionDep
from app.core.exceptions import InvalidValueError
from app.core.models import AuditEvent
from app.core.pagination import Page
from app.core.security import CurrentUser, Role, require_role

from ..schemas import ActivityActor, AuditEventFilters, AuditEventRead
from ._changes import to_activity_changes
from ._people import EventPeople, person_id_of


class AuditEventService:
    """The activity log, read only."""

    def __init__(
        self,
        session: SessionDep,
        user: CurrentUser,
        people: Annotated[EventPeople, Depends()],
    ) -> None:
        self.session = session
        self.user = user
        self.people = people

    async def list_events(self, filters: AuditEventFilters) -> Page[AuditEventRead]:
        """Return one page of the log. Raises `PermissionDeniedError` unless an Admin asks."""
        require_role(self.user, Role.ADMIN)
        conditions = list(_conditions(filters))
        total = await self.session.scalar(select(func.count(AuditEvent.id)).where(*conditions))
        is_descending = filters.sort.startswith("-")
        order = [
            column.desc() if is_descending else column.asc()
            for column in (AuditEvent.occurred_at, AuditEvent.id)
        ]
        statement = select(AuditEvent).where(*conditions).order_by(*order)
        rows = await self.session.scalars(statement.offset(filters.offset).limit(filters.size))
        return Page(
            items=await self._to_reads(list(rows)),
            page=filters.page,
            size=filters.size,
            total=total or 0,
        )

    async def _to_reads(self, events: list[AuditEvent]) -> list[AuditEventRead]:
        names = await self.people.read_names(events)
        return [_to_read(event, names) for event in events]


def _conditions(filters: AuditEventFilters) -> Iterator[ColumnElement[bool]]:
    if filters.from_day and filters.to_day and filters.from_day > filters.to_day:
        raise InvalidValueError("invalid_range", "Choose an end on or after the start.", "to_day")
    if filters.action:
        yield AuditEvent.action.in_(filters.action)
    if filters.actor_id:
        yield AuditEvent.actor_id == filters.actor_id
    if filters.outcome:
        yield AuditEvent.outcome == filters.outcome
    if filters.from_day:
        yield AuditEvent.occurred_at >= at_manila(filters.from_day)
    if filters.to_day:
        yield AuditEvent.occurred_at < at_manila(filters.to_day + timedelta(days=1))


def _to_read(event: AuditEvent, names: Mapping[UUID, str]) -> AuditEventRead:
    actor_id, person_id = event.actor_id, person_id_of(event)
    return AuditEventRead(
        id=event.id,
        occurred_at=event.occurred_at,
        actor=ActivityActor(
            type=event.actor_type, id=actor_id, name=names.get(actor_id) if actor_id else None
        ),
        action=event.action,
        outcome=event.outcome,
        reason=event.reason,
        target_type=event.target_type,
        target_label=event.target_label,
        person_name=names.get(person_id) if person_id else None,
        changes=to_activity_changes(event.changes),
    )
