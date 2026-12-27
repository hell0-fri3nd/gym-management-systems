from datetime import datetime, time

RENEWAL_REMINDER = "renewal_reminder"

# No reminder goes out before 8 AM or after 8 PM at the gym
EARLIEST_REMINDER_TIME = time(8)
LATEST_REMINDER_TIME = time(20)


def is_reminder_time(clock_time: time) -> bool:
    """Say whether a reminder may be sent at this time of day at the gym."""
    return EARLIEST_REMINDER_TIME <= clock_time <= LATEST_REMINDER_TIME


def may_remind_at(moment: datetime) -> bool:
    """Say whether a reminder may be sent at this moment, given in Manila time."""
    return is_reminder_time(moment.time())
