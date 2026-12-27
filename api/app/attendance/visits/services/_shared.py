from collections.abc import Iterable
from typing import Annotated
from uuid import UUID

from fastapi import Depends
from sqlalchemy.ext.asyncio import AsyncSession

from app.attendance.visit_events import Person, Visit, VisitAction, VisitMark, record_visit
from app.billing.memberships import MembershipDirectory
from app.billing.payments import PaymentDirectory
from app.core.exceptions import ConflictError, NotFoundError
from app.identity.users import UserDirectory

UserDirectoryDep = Annotated[UserDirectory, Depends()]
MembershipDirectoryDep = Annotated[MembershipDirectory, Depends()]
PaymentDirectoryDep = Annotated[PaymentDirectory, Depends()]


def visit_not_found() -> NotFoundError:
    return NotFoundError("visit_not_found", "Visit not found among today's visits.")


def find_open_visit(
    visits: Iterable[Visit], contact_number: str, person_id: UUID | None = None
) -> Visit | None:
    """Return the open visit of this number or person, or None. Call it under the lock.

    Someone already in the gym comes before a form still waiting under another number.
    """
    found = [visit for visit in visits if visit.is_open and visit.is_of(contact_number, person_id)]
    return max(found, key=lambda visit: visit.is_present, default=None)


def refuse_if_present(visit: Visit | None) -> None:
    """Raise `ConflictError` when the person is already in the gym."""
    if visit is not None and visit.is_present:
        raise ConflictError("visit_already_open", "This person is already checked in.")


def continue_or_replace(
    session: AsyncSession, waiting: Visit | None, person: Person
) -> Visit | None:
    """Return the waiting visit when it is this person's. Undo it when it is not.

    Whoever sent the form holds its visit code. Continuing the visit for someone else would let
    that phone check them out.
    """
    if waiting is None or (waiting.person is not None and waiting.person.id == person.id):
        return waiting
    record_visit(session, VisitAction.UNDO, VisitMark.of(waiting))
    return None
