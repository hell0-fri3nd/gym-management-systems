from datetime import date, time


def format_time(clock_time: time) -> str:
    """Return a time as people read it: `6:00 AM`."""
    return f"{clock_time.hour % 12 or 12}:{clock_time:%M %p}"


def format_short_day(day: date) -> str:
    """Return a day as people read it: `Mon, Dec 28`."""
    return f"{day:%a, %b} {day.day}"
