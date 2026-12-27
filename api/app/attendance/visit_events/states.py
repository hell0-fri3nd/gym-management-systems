from enum import StrEnum


class VisitAction(StrEnum):
    REQUEST = "visit.request"
    CHECK_IN = "visit.check_in"
    LEAVE_REQUEST = "visit.leave_request"
    CHECK_OUT = "visit.check_out"
    CLOSE = "visit.close"
    UNDO = "visit.undo"


class VisitState(StrEnum):
    WAITING = "waiting"
    CHECKED_IN = "checked_in"
    WAITING_TO_LEAVE = "waiting_to_leave"
    CHECKED_OUT = "checked_out"
    CLOSED = "closed"
    UNDONE = "undone"


class VisitMethod(StrEnum):
    APP = "app"
    QR_FORM = "qr_form"
    STAFF = "staff"


class PersonType(StrEnum):
    """The table the person is in, as `target_type` keeps it."""

    MEMBER = "users"
    GUEST = "guests"


STATE_AFTER = {
    VisitAction.REQUEST: VisitState.WAITING,
    VisitAction.CHECK_IN: VisitState.CHECKED_IN,
    VisitAction.LEAVE_REQUEST: VisitState.WAITING_TO_LEAVE,
    VisitAction.CHECK_OUT: VisitState.CHECKED_OUT,
    VisitAction.CLOSE: VisitState.CLOSED,
    VisitAction.UNDO: VisitState.UNDONE,
}

# A visit only moves forward. `occurred_at` is when a transaction began, so a transaction that
# waited for the lock can carry an earlier time than the event before it: the step decides
STEP = {action: step for step, action in enumerate(VisitAction)}

PRESENT_STATES = frozenset({VisitState.CHECKED_IN, VisitState.WAITING_TO_LEAVE})
OPEN_STATES = PRESENT_STATES | {VisitState.WAITING}
