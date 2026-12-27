from datetime import datetime, timedelta
from typing import Any
from uuid import UUID, uuid4

from sqlalchemy.ext.asyncio import AsyncSession

from app.coaching.coaching_sessions.models import CoachingSession
from app.coaching.coaching_sessions.values import SessionStatus
from app.core.audit import AuditEntry
from app.core.security import Role

from .journal import Actor, created, record_at, stamps
from .people import People
from .session_plans import CHANGE_TIME, SESSION_PLANS, START_TIME, SessionPlan
from .setup import SESSION_MINUTES
from .timeframe import Timeframe


class SampleCoaching:
    """The member's sessions with the sample coach, past and booked."""

    def __init__(self, session: AsyncSession, people: People, timeframe: Timeframe) -> None:
        self.session = session
        self.timeframe = timeframe
        self.coach_id, self.member_id = people.coach.id, people.member.id

    def add_all(self, pack_id: UUID) -> None:
        """Add every planned session. One that is not over yet stays booked."""
        for plan in SESSION_PLANS:
            row = self._book(plan, pack_id)
            if plan.status is SessionStatus.CANCELLED:
                self._cancel(row, plan)
            elif plan.status is not SessionStatus.SCHEDULED:
                self._settle(row, plan.status)

    def _book(self, plan: SessionPlan, pack_id: UUID) -> CoachingSession:
        booked_at = self.timeframe.at(plan.booked_on, CHANGE_TIME)
        starts_at = self.timeframe.at(plan.day, START_TIME)
        row = CoachingSession(
            id=uuid4(),
            coaching_pack_id=pack_id,
            coach_user_id=self.coach_id,
            starts_at=starts_at,
            ends_at=starts_at + timedelta(minutes=SESSION_MINUTES),
            type=plan.type,
            status=SessionStatus.SCHEDULED.value,
            **stamps(booked_at, self.member_id),
        )
        self.session.add(row)
        changes = created(
            coaching_pack_id=str(pack_id),
            coach_user_id=str(self.coach_id),
            starts_at=starts_at.isoformat(),
            status=row.status,
        )
        entry = _entry("coaching_session.create", row, changes)
        record_at(self.session, booked_at, Actor.user(self.member_id, Role.MEMBER), entry)
        return row

    def _cancel(self, row: CoachingSession, plan: SessionPlan) -> None:
        # The day before, so more than 12 hours ahead: the session goes back to the pack
        moment = self.timeframe.at(plan.day - 1, CHANGE_TIME)
        row.cancelled_at, row.is_returned = moment, True
        changes = _move(row, SessionStatus.CANCELLED, moment, self.member_id)
        changes["is_returned"] = {"before": None, "after": True}
        entry = _entry("coaching_session.cancel", row, changes)
        record_at(self.session, moment, Actor.user(self.member_id, Role.MEMBER), entry)

    def _settle(self, row: CoachingSession, status: SessionStatus) -> None:
        if not self.timeframe.has_happened(row.ends_at):
            return
        action = "complete" if status is SessionStatus.DONE else "miss"
        changes = _move(row, status, row.ends_at, self.coach_id)
        entry = _entry(f"coaching_session.{action}", row, changes)
        record_at(self.session, row.ends_at, Actor.user(self.coach_id, Role.COACH), entry)


def _move(
    row: CoachingSession, status: SessionStatus, moment: datetime, user_id: UUID
) -> dict[str, Any]:
    """Set the new status, and return it as the event's `changes`."""
    changes = {"status": {"before": row.status, "after": status.value}}
    row.status, row.updated_at, row.updated_by = status.value, moment, user_id
    return changes


def _entry(action: str, row: CoachingSession, changes: dict[str, Any]) -> AuditEntry:
    return AuditEntry(
        action=action, target_type="coaching_sessions", target_id=row.id, changes=changes
    )
