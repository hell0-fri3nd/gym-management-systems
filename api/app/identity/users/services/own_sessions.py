import hashlib

from sqlalchemy import func, or_, select

from app.core.audit import Outcome
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.models import AuditEvent
from app.core.pagination import Page, PageParams
from app.core.security import CurrentUser
from app.core.security.tokens import REFRESH_TOKEN_LIFETIME

from ..actions import IdentityAction
from ..schemas import SessionRead
from .credentials import CredentialStoreDep


class OwnSessionListService:
    """Where the signed-in person signed in, read from `audit_events`."""

    def __init__(
        self, session: SessionDep, user: CurrentUser, credentials: CredentialStoreDep
    ) -> None:
        self.session = session
        self.user = user
        self.credentials = credentials

    async def list(self, params: PageParams) -> Page[SessionRead]:
        """List this session and the sign-ins that nothing has ended yet, newest first."""
        current = hash_session(self.user)
        account = await self.credentials.get(self.user.id)
        ends = (account.password_changed_at, account.sessions_ended_at) if account else ()
        since = max([utc_now() - REFRESH_TOKEN_LIFETIME, *(end for end in ends if end)])
        statement = select(AuditEvent).where(
            AuditEvent.actor_id == self.user.id,
            AuditEvent.action == IdentityAction.SIGN_IN,
            AuditEvent.outcome == Outcome.SUCCESS,
            or_(AuditEvent.occurred_at > since, AuditEvent.session_hash == current),
        )
        total = await self.session.scalar(select(func.count()).select_from(statement.subquery()))
        page = statement.order_by(AuditEvent.occurred_at.desc(), AuditEvent.id)
        events = await self.session.scalars(page.offset(params.offset).limit(params.size))
        items = [
            SessionRead(
                id=event.id,
                signed_in_at=event.occurred_at,
                user_agent=event.user_agent,
                is_current=event.session_hash == current,
            )
            for event in events
        ]
        return Page(items=items, page=params.page, size=params.size, total=total or 0)


def hash_session(user: CurrentUser) -> str:
    """Return the session's `session_hash`, as `core/audit.py` writes it."""
    return hashlib.sha256(str(user.session_id).encode()).hexdigest()
