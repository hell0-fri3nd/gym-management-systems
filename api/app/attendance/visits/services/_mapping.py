from collections.abc import Iterable
from uuid import UUID

from app.attendance.visit_events import Person, Visit, VisitMethod, find_earlier_check_in

from ..schemas import VisitPersonRead, VisitRead
from ..schemas.responses import VisitHandlerRead, VisitWarningRead
from .saved_people import SavedPerson


def for_member(visit: Visit) -> VisitRead:
    """Return what the member whose visit it is may see."""
    return VisitRead(
        id=visit.id,
        state=visit.state,
        method=VisitMethod(visit.method),
        name=visit.name,
        requested_at=visit.started_at,
        checked_in_at=visit.checked_in_at,
        checked_out_at=visit.checked_out_at,
    )


def to_person(person: Person | None, names: dict[UUID, str]) -> VisitPersonRead | None:
    """Return the person with the name saved now, not the one typed that day."""
    if person is None:
        return None
    return VisitPersonRead(
        type="member" if person.is_member else "guest",
        id=person.id,
        name=names.get(person.id, person.name),
    )


def to_saved_person(saved: SavedPerson) -> VisitPersonRead | None:
    """Return the member, or else the guest, or None."""
    if saved.member:
        return VisitPersonRead(type="member", id=saved.member.id, name=saved.member.name)
    if saved.guest:
        return VisitPersonRead(type="guest", id=saved.guest.id, name=saved.guest.name)
    return None


def to_handler(user_id: UUID | None, names: dict[UUID, str]) -> VisitHandlerRead | None:
    return VisitHandlerRead(id=user_id, name=names.get(user_id, "")) if user_id else None


def to_warning(visit: Visit, others: Iterable[Visit]) -> VisitWarningRead | None:
    earlier = find_earlier_check_in(visit, others)
    return VisitWarningRead(checked_in_at=earlier) if earlier else None
