from sqlalchemy import func, select

from app.core.audit import AuditEntry, Outcome, record
from app.core.clock import utc_now
from app.core.database import SessionDep
from app.core.exceptions import UnauthenticatedError
from app.core.models import AuditEvent
from app.core.security import CurrentUser

from .._queries import find_user
from ..actions import IdentityAction
from ..models import User
from ..schemas import TokenPairRead
from ..token_issue import issue_token_pair
from .own_sessions import hash_session

ENDING_ACTIONS = [
    IdentityAction.END_OTHER_SESSIONS,
    IdentityAction.CHANGE_PASSWORD,
    IdentityAction.SET_PASSWORD,
]


class SessionEndingService:
    """Signs the person out everywhere else."""

    def __init__(self, session: SessionDep, user: CurrentUser) -> None:
        self.session = session
        self.user = user

    async def end_others(self) -> TokenPairRead:
        """End every other session and return a new pair for this one.

        Raises `UnauthenticatedError` when the account is turned off or this session has ended.
        """
        found = await find_user(self.session, User.id == self.user.id, for_update=True)
        if found is None or not found[0].is_active or await self._has_ended():
            raise UnauthenticatedError("session_ended", "Please sign in again.")
        user, roles = found
        user.sessions_ended_at = utc_now()
        entry = AuditEntry(
            action=IdentityAction.END_OTHER_SESSIONS, target_type="users", target_id=user.id
        )
        record(self.session, entry)
        await self.session.commit()
        return issue_token_pair(user.id, self.user.session_id, roles)

    async def _has_ended(self) -> bool:
        # An access token outlives its session by up to 15 minutes. Without this check it
        # could be traded for a new refresh token after a password change ended the session
        ending = select(AuditEvent).where(
            AuditEvent.target_type == "users",
            AuditEvent.target_id == self.user.id,
            AuditEvent.action.in_(ENDING_ACTIONS),
            AuditEvent.outcome == Outcome.SUCCESS,
        )
        newest = ending.order_by(AuditEvent.occurred_at.desc()).limit(1)
        last = (await self.session.scalars(newest)).first()
        current = hash_session(self.user)
        if last is None or last.session_hash == current:
            return False
        signed_in_at = await self.session.scalar(
            select(func.max(AuditEvent.occurred_at)).where(
                AuditEvent.actor_id == self.user.id,
                AuditEvent.action == IdentityAction.SIGN_IN,
                AuditEvent.outcome == Outcome.SUCCESS,
                AuditEvent.session_hash == current,
            )
        )
        return signed_in_at is None or signed_in_at < last.occurred_at
