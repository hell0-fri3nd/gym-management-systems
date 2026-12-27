from enum import StrEnum


class IdentityAction(StrEnum):
    """The `audit_events` actions of this domain."""

    SIGN_IN = "auth.sign_in"
    SIGN_OUT = "auth.sign_out"
    REFRESH = "auth.refresh"
    REFRESH_WITH_PIN = "auth.refresh_pin"
    END_OTHER_SESSIONS = "auth.end_other_sessions"
    CONFIRM_PASSWORD = "password.confirm"
    CHANGE_PASSWORD = "password.change"
    SET_PASSWORD = "password.set"
    REQUEST_PASSWORD_LINK = "password_link.request"
    SEND_PASSWORD_LINK = "password_link.send"
    CHANGE_PIN = "pin.change"
    RESET_PIN = "pin.reset"
    CREATE_USER = "user.create"
    UPDATE_USER = "user.update"
    CREATE_MEMBER = "member.create"
    UPDATE_MEMBER = "member.update"
