from dataclasses import dataclass
from datetime import time

from app.coaching.coaching_sessions.values import SessionStatus

START_TIME = time(17)
# When the member books or cancels
CHANGE_TIME = time(10)


@dataclass(frozen=True, slots=True)
class SessionPlan:
    """A session at 5 PM. Days are counted as in `Timeframe`."""

    day: int
    type: str
    booked_on: int
    status: SessionStatus = SessionStatus.SCHEDULED


# The done ones are on days the member also visits: see MEMBER_VISITS
SESSION_PLANS = (
    SessionPlan(1, "Strength", 0, SessionStatus.DONE),
    SessionPlan(3, "Mobility", 2, SessionStatus.DONE),
    SessionPlan(6, "Strength", 5, SessionStatus.MISSED),
    SessionPlan(7, "Conditioning", 6, SessionStatus.DONE),
    SessionPlan(9, "Mobility", 7, SessionStatus.CANCELLED),
    SessionPlan(12, "Strength", 11, SessionStatus.DONE),
    SessionPlan(13, "Mobility", 12, SessionStatus.DONE),
    SessionPlan(14, "Strength", 12),
    SessionPlan(16, "Conditioning", 12),
)
