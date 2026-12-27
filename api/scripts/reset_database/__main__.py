"""Empty the local database, run every migration, and add 14 days of sample data.

`python -m scripts.reset_database`, in `api/`. Development only: everything saved is lost,
and it does not ask first.
"""

from alembic import command
from alembic.config import Config

from app.core.config import API_ROOT
from app.identity._command_line import open_session, run
from app.identity.users import SampleAccountService

from .credentials import SampleCredentials, read_credentials
from .safety import refuse_unsafe_database
from .sample import DAYS, add_history
from .wipe import drop_everything


async def _wipe() -> None:
    async with open_session() as session:
        await drop_everything(session)


async def _seed(credentials: SampleCredentials) -> None:
    async with open_session() as session:
        accounts = await SampleAccountService(session).create(
            credentials.e2e_password, credentials.e2e_pin
        )
        await add_history(session)
    for account in accounts:
        print(f"{account.role}: {account.email}")


def main() -> None:
    refuse_unsafe_database()
    # Read before anything is dropped, so stopping here loses nothing
    credentials = read_credentials()

    run(_wipe)
    # Outside `run`: alembic/env.py starts its own event loop
    command.upgrade(Config(API_ROOT / "alembic.ini"), "head")
    run(lambda: _seed(credentials))
    print(f"Done: {DAYS} days of sample data. Restart the API, then sign in again.")


if __name__ == "__main__":
    main()
