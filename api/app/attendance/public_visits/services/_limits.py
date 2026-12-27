import asyncio
from collections.abc import AsyncIterator
from contextlib import asynccontextmanager
from datetime import timedelta

from sqlalchemy.ext.asyncio import AsyncSession

from app.attendance.visit_events import VisitAction, VisitMethod
from app.core.models import AuditEvent
from app.core.rate_limit import RateLimit, enforce_rate_limit, from_this_client

# Longer than any of the paths takes, and well under the 2 seconds a check-in may take
ANSWER_SECONDS = 0.5
WINDOW = timedelta(minutes=15)
FORMS_PER_NUMBER = 5
# People in the gym share its Wi-Fi, so one address is many phones
FORMS_PER_ADDRESS = 40


async def enforce_form_limits(session: AsyncSession, contact_number: str) -> None:
    """Raise `RateLimitedError` after too many forms for one number or from one address."""
    is_form = AuditEvent.changes["method"].astext == VisitMethod.QR_FORM.value
    is_number = AuditEvent.changes["contact_number"].astext == contact_number
    # A form is recorded as one of these two
    for action in (VisitAction.REQUEST, VisitAction.CHECK_IN):
        per_number = RateLimit(action.value, FORMS_PER_NUMBER, WINDOW)
        await enforce_rate_limit(session, per_number, is_form, is_number)
        per_address = RateLimit(action.value, FORMS_PER_ADDRESS, WINDOW)
        await enforce_rate_limit(session, per_address, is_form, from_this_client())


@asynccontextmanager
async def steady_answer() -> AsyncIterator[None]:
    """Make every answer take as long, so the time never says what was found."""
    loop = asyncio.get_running_loop()
    ready_at = loop.time() + ANSWER_SECONDS
    try:
        yield
    finally:
        await asyncio.sleep(max(0, ready_at - loop.time()))
