import secrets
from typing import Annotated
from uuid import uuid4

from fastapi import Depends

from app.attendance.gym_qr import is_qr_code_current
from app.attendance.visit_events import (
    VisitAction,
    VisitMark,
    VisitMethod,
    VisitReader,
    lock_contacts,
    record_visit,
)
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.exceptions import NotFoundError

from ..schemas import PublicVisitCreate, PublicVisitCreated
from ._limits import enforce_form_limits, steady_answer
from ._shared import hash_visit_code, public_fields
from .identification import FormIdentification

VISIT_CODE_BYTES = 32


class PublicCheckInService:
    """Takes the attendance form, with nobody signed in."""

    def __init__(
        self,
        session: SessionDep,
        identification: Annotated[FormIdentification, Depends()],
    ) -> None:
        self.session = session
        self.identification = identification
        self.reader = VisitReader(session)

    async def send_form(self, form: PublicVisitCreate) -> PublicVisitCreated:
        """Check in a member at the gym whose name and membership are right. Everyone else waits.

        Raises `RateLimitedError`. The answer never says why someone waits.
        """
        await enforce_form_limits(self.session, form.email)
        async with steady_answer():
            answer = await self._save(form)
            # Give the connection back before the wait
            await self.session.close()
            return answer

    async def _save(self, form: PublicVisitCreate) -> PublicVisitCreated:
        await lock_contacts(self.session, form.email, form.contact_number)
        visits = await self.reader.list_recent()
        person, may_enter = await self.identification.identify(form)
        # One open visit per email. This phone is told to wait, like any other: saying more
        # would tell a stranger that this person is in the gym
        is_duplicate = any(visit.is_open and visit.is_of(form.email) for visit in visits)
        visit_code = secrets.token_urlsafe(VISIT_CODE_BYTES)
        mark = VisitMark(
            visit_id=uuid4(),
            email=form.email,
            contact_number=form.contact_number,
            method=VisitMethod.QR_FORM,
            person=None if is_duplicate else person,
            name=form.name,
            consented_at=utc_now(),
            visit_code_hash=hash_visit_code(visit_code),
        )
        # Only the screen at the gym shows a current code
        is_let_in = may_enter and not is_duplicate and is_qr_code_current(form.qr_code)
        action = VisitAction.CHECK_IN if is_let_in else VisitAction.REQUEST
        record_visit(self.session, action, mark, is_duplicate=is_duplicate)
        await self.session.commit()
        saved = await self.reader.find_by_code(hash_visit_code(visit_code))
        if saved is None:
            raise NotFoundError("visit_not_found", "Visit not found.")
        return PublicVisitCreated(**public_fields(saved), visit_code=visit_code)
