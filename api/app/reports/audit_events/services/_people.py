from collections.abc import Collection
from typing import Annotated
from uuid import UUID

from fastapi import Depends

from app.attendance.guests import GuestDirectory
from app.core.models import AuditEvent
from app.identity.users import UserDirectory

# The fields of `changes` that say whose payment, membership or pack an event is about
PERSON_FIELDS = ("member_user_id", "guest_id")


class EventPeople:
    """The names of the people in a list of events."""

    def __init__(
        self,
        users: Annotated[UserDirectory, Depends()],
        guests: Annotated[GuestDirectory, Depends()],
    ) -> None:
        self.users = users
        self.guests = guests

    async def read_names(self, events: Collection[AuditEvent]) -> dict[UUID, str]:
        """Return the name of every actor and every person the events are about."""
        ids = {event.actor_id for event in events} | {person_id_of(event) for event in events}
        known_ids = {person_id for person_id in ids if person_id}
        people = await self.users.get_many(known_ids)
        guests = await self.guests.get_many(known_ids - people.keys())
        return {person_id: person.name for person_id, person in (*people.items(), *guests.items())}


def person_id_of(event: AuditEvent) -> UUID | None:
    """Return the id of the member or guest named in `changes`, if any."""
    changes = event.changes or {}
    for field in PERSON_FIELDS:
        value = changes.get(field)
        person_id = value.get("after") if isinstance(value, dict) else value
        try:
            return UUID(person_id)
        except (AttributeError, TypeError, ValueError):
            continue
    return None
