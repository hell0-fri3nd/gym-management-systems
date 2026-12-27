"""Create one sample account per role, in development only.

`python -m app.identity.seed_accounts`, after the migrations. Safe to run again.
"""

from app.core.config import get_settings
from app.identity._command_line import ask_password, ask_pin, open_session, run
from app.identity.users import SampleAccountService


async def seed_accounts() -> None:
    if not get_settings().is_development:
        raise SystemExit("Sample accounts are for development only. Use create_admin.")
    password = ask_password("One password for all four, at least 12 characters")
    staff_pin = ask_pin("PIN for the Staff account, 6 digits")
    async with open_session() as session:
        results = await SampleAccountService(session).create(password, staff_pin)
    for result in results:
        state = "created" if result.is_created else "skipped, it already exists"
        print(f"{result.role}: {result.email} {state}")


if __name__ == "__main__":
    run(seed_accounts)
