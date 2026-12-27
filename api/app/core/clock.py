from datetime import UTC, date, datetime, time, timedelta, timezone

# Philippine time has no daylight saving, so a fixed offset needs no time zone database
MANILA = timezone(timedelta(hours=8), "Asia/Manila")


def utc_now() -> datetime:
    """Return the current time in UTC."""
    return datetime.now(UTC)


def manila_now() -> datetime:
    """Return the current time at the gym."""
    return datetime.now(MANILA)


def manila_today() -> date:
    """Return today's date at the gym."""
    return manila_now().date()


def at_manila(day: date, clock_time: time = time.min) -> datetime:
    """Return the moment a day, or a time on that day, starts at the gym."""
    return datetime.combine(day, clock_time, MANILA)
