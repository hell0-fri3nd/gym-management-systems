from sqlalchemy import Connection, event, func, select

from app.core.models import AuditEvent

from .states import VisitAction

CHANNEL = "visit_changes"
VISIT_ACTIONS = frozenset(action.value for action in VisitAction)


@event.listens_for(AuditEvent, "after_insert")
def announce_visit(_: object, connection: Connection, audit_event: AuditEvent) -> None:
    """Tell every API process which visit changed. PostgreSQL sends it only on commit."""
    if audit_event.action not in VISIT_ACTIONS or not audit_event.changes:
        return
    visit_id = audit_event.changes["visit_id"]
    connection.execute(select(func.pg_notify(CHANNEL, visit_id)))
