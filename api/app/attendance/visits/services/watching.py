from collections.abc import AsyncIterator

from app.attendance.visit_events import VisitFeedDep, stream_changes
from app.core.security import CurrentUser, Role, require_role


class VisitWatchService:
    """Tells the front desk when to read the Waiting list again."""

    def __init__(self, user: CurrentUser, feed: VisitFeedDep) -> None:
        self.user = user
        self.feed = feed

    def watch(self) -> AsyncIterator[bytes]:
        """Return the stream of every visit's changes. Raises `RateLimitedError` when full."""
        require_role(self.user, Role.STAFF, Role.ADMIN)
        self.feed.refuse_when_full()
        return stream_changes(self.feed)
