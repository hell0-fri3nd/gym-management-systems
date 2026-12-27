from dataclasses import dataclass, replace
from datetime import datetime
from typing import Any, Self
from uuid import UUID

from sqlalchemy.ext.asyncio import AsyncSession

from app.core.audit import AuditEntry, Outcome, record

from .states import VisitAction, VisitMethod
from .visit import Person, Visit


@dataclass(frozen=True, slots=True, kw_only=True)
class VisitMark:
    """What the events of one visit keep. `name` is the name typed on the form."""

    visit_id: UUID
    email: str | None
    contact_number: str | None
    method: VisitMethod
    person: Person | None = None
    name: str | None = None
    payment_id: UUID | None = None
    consented_at: datetime | None = None
    # In `changes`, not in `session_hash`: core/audit.py fills that column from the token only
    visit_code_hash: str | None = None

    @classmethod
    def of(cls, visit: Visit, *, person: Person | None = None) -> Self:
        """Continue a visit, as the person Staff just confirmed when one is given."""
        return cls(
            visit_id=visit.id,
            email=visit.email,
            contact_number=visit.contact_number,
            method=VisitMethod(visit.method),
            person=person or visit.person,
            name=person.name if person else visit.name,
        )

    def paid_with(self, payment_id: UUID | None) -> Self:
        """Return the same visit with the day pass it uses."""
        return replace(self, payment_id=payment_id)

    def to_changes(self) -> dict[str, Any]:
        """Return what goes in `changes`, without the empty values."""
        details = {
            "visit_id": str(self.visit_id),
            "email": self.email,
            "contact_number": self.contact_number,
            "method": self.method.value,
            "payment_id": str(self.payment_id) if self.payment_id else None,
            "consented_at": self.consented_at.isoformat() if self.consented_at else None,
            "visit_code_hash": self.visit_code_hash,
        }
        return {key: value for key, value in details.items() if value is not None}


def record_visit(
    session: AsyncSession, action: VisitAction, mark: VisitMark, *, is_duplicate: bool = False
) -> None:
    """Add one step of a visit to the caller's transaction. Does not commit."""
    person = mark.person
    entry = AuditEntry(
        action=action.value,
        outcome=Outcome.FAILURE if is_duplicate else Outcome.SUCCESS,
        reason="open_visit_exists" if is_duplicate else None,
        target_type=person.type.value if person else None,
        target_id=person.id if person else None,
        target_label=mark.name or (person.name if person else None),
        changes=mark.to_changes(),
    )
    record(session, entry)
