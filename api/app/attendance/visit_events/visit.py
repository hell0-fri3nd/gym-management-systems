from dataclasses import dataclass
from datetime import datetime
from uuid import UUID

from .states import OPEN_STATES, PRESENT_STATES, PersonType, VisitState


@dataclass(frozen=True, slots=True, kw_only=True)
class Person:
    type: PersonType
    id: UUID
    name: str

    @property
    def is_member(self) -> bool:
        return self.type is PersonType.MEMBER


@dataclass(frozen=True, slots=True, kw_only=True)
class Visit:
    """One visit, worked out from its events. `person` is None while a name doesn't match."""

    id: UUID
    state: VisitState
    # None for a member whose account has no email
    email: str | None
    contact_number: str | None
    method: str
    name: str
    typed_name: str
    person: Person | None
    started_at: datetime
    checked_in_at: datetime | None
    leave_requested_at: datetime | None
    checked_out_at: datetime | None
    payment_id: UUID | None
    handled_by_user_id: UUID | None
    # A form sent for an email that already had an open visit. Only its own phone ever sees it
    is_duplicate: bool
    # It has an event that ended it. False on a visit of an earlier day the job did not close yet
    is_settled: bool

    @property
    def is_open(self) -> bool:
        return self.state in OPEN_STATES

    @property
    def is_present(self) -> bool:
        return self.state in PRESENT_STATES

    @property
    def is_counted(self) -> bool:
        """Say whether it is a real visit: checked in, and not undone."""
        return self.checked_in_at is not None and self.state is not VisitState.UNDONE

    @property
    def contacts(self) -> tuple[str | None, str | None]:
        """Return what to lock before changing it."""
        return self.email, self.contact_number

    def is_of(self, email: str | None, person_id: UUID | None = None) -> bool:
        """Say whether it belongs to this email or person."""
        is_person = self.person is not None and self.person.id == person_id
        return is_person or (email is not None and self.email == email)
