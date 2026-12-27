from collections import defaultdict
from collections.abc import Iterable, Sequence
from datetime import datetime, timedelta
from uuid import UUID

from app.core.audit import Outcome
from app.core.models import AuditEvent

from .states import OPEN_STATES, STATE_AFTER, STEP, PersonType, VisitAction, VisitState
from .visit import Person, Visit

REPEAT_WINDOW = timedelta(hours=2)


def build_visits(events: Iterable[AuditEvent], day_start: datetime) -> list[Visit]:
    """Return the visits these events describe, oldest first.

    An open visit that began before `day_start`, the start of today at the gym, counts as closed.
    """
    events_by_visit: defaultdict[str, list[AuditEvent]] = defaultdict(list)
    for event in events:
        events_by_visit[(event.changes or {})["visit_id"]].append(event)
    visits = [_build_visit(steps, day_start) for steps in events_by_visit.values()]
    return sorted(visits, key=lambda visit: visit.started_at)


def find_earlier_check_in(visit: Visit, visits: Iterable[Visit]) -> datetime | None:
    """Return when this person last checked in within 2 hours before this visit, or None."""
    moment = visit.checked_in_at or visit.started_at
    person_id = visit.person.id if visit.person else None
    earlier = [
        other.checked_in_at
        for other in visits
        if other.checked_in_at
        and other.id != visit.id
        and other.is_counted
        and other.is_of(visit.email, person_id)
        and moment - REPEAT_WINDOW <= other.checked_in_at <= moment
    ]
    return max(earlier, default=None)


def _build_visit(events: Sequence[AuditEvent], day_start: datetime) -> Visit:
    events = sorted(events, key=lambda event: STEP[VisitAction(event.action)])
    first, last = events[0], events[-1]
    details = {key: value for event in events for key, value in (event.changes or {}).items()}
    times = {VisitAction(event.action): event.occurred_at for event in events}
    person = next((found for event in reversed(events) if (found := _person_of(event))), None)
    names = [event.target_label for event in events if event.target_label]
    state = STATE_AFTER[VisitAction(last.action)]
    is_stale = state in OPEN_STATES and first.occurred_at < day_start
    payment_id = details.get("payment_id")
    return Visit(
        id=UUID(details["visit_id"]),
        state=VisitState.CLOSED if is_stale else state,
        email=details.get("email"),
        contact_number=details.get("contact_number"),
        method=details["method"],
        name=names[-1] if names else "",
        typed_name=names[0] if names else "",
        person=person,
        started_at=first.occurred_at,
        checked_in_at=times.get(VisitAction.CHECK_IN),
        leave_requested_at=times.get(VisitAction.LEAVE_REQUEST),
        checked_out_at=times.get(VisitAction.CHECK_OUT),
        payment_id=UUID(payment_id) if payment_id else None,
        handled_by_user_id=_handler_of(events, person),
        is_duplicate=first.outcome != Outcome.SUCCESS,
        is_settled=state not in OPEN_STATES,
    )


def _person_of(event: AuditEvent) -> Person | None:
    if event.target_id is None or event.target_type is None:
        return None
    return Person(
        type=PersonType(event.target_type), id=event.target_id, name=event.target_label or ""
    )


def _handler_of(events: Sequence[AuditEvent], person: Person | None) -> UUID | None:
    """Return the Staff member who settled it last. A member's own check-in has none."""
    own_id = person.id if person else None
    actors = (event.actor_id for event in reversed(events))
    return next((actor for actor in actors if actor and actor != own_id), None)
