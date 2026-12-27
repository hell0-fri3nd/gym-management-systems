import re
from datetime import date

FIRST_NAME = "[first name]"
PACKAGE = "[package]"
END_DATE = "[end date]"
PLACEHOLDERS = frozenset({FIRST_NAME, PACKAGE, END_DATE})

DEFAULT_MESSAGE = (
    "Hi [first name], your [package] gym membership ends on [end date]. Renew at the front desk"
    " to keep your schedule. Reply STOP to stop these reminders."
)

_PATTERN = re.compile("|".join(re.escape(placeholder) for placeholder in sorted(PLACEHOLDERS)))


def fill_message(message: str, *, name: str, package_name: str, ends_on: date) -> str:
    """Fill in the words in brackets, in one pass, so a name cannot add another placeholder."""
    values = {
        FIRST_NAME: next(iter(name.split()), name),
        PACKAGE: package_name,
        END_DATE: format_day(ends_on),
    }
    return _PATTERN.sub(lambda match: values[match.group()], message)


def format_day(day: date) -> str:
    """Return a day as people read it: `Thursday, Dec 31`."""
    return f"{day:%A, %b} {day.day}"
