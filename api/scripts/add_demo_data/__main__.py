"""Add demo accounts and 14 days of sample data to a database with no gym data yet.

`python -m scripts.add_demo_data`, in `api/`, after the migrations. Works in every environment.
It deletes nothing, and asks before it adds anything.
"""

from app.identity._command_line import ask_password, ask_pin, open_session, run
from app.identity.users import SampleAccountService
from scripts.reset_database.sample import DAYS, add_history

from .safety import confirm_database, refuse_published_password, refuse_used_database


async def add_demo_data() -> None:
    async with open_session() as session:
        await refuse_used_database(session)
        confirm_database()
        password = ask_password("One password for Staff, Coach and Member, at least 12 characters")
        refuse_published_password(password)
        staff_pin = ask_pin("PIN for the Staff account, 6 digits")
        # The connection may have been closed while the questions were open
        await session.rollback()
        accounts = await SampleAccountService(session).create_demo(password, staff_pin)
        await add_history(session)
    for account in accounts:
        state = "created" if account.is_created else "already there, its password is unchanged"
        print(f"{account.role}: {account.email} {state}")
    print(f"Done: {DAYS} days of sample data.")


if __name__ == "__main__":
    run(add_demo_data)
