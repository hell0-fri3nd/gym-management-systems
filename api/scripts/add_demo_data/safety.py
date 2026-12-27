from pydantic import SecretStr
from sqlalchemy import exists, select, text
from sqlalchemy.ext.asyncio import AsyncSession

from app.attendance.guests.models import Guest
from app.attendance.opening_hours.models import OpeningHour
from app.billing.packages.models import Package
from app.billing.payments.models import Payment
from app.core.database import get_engine

GYM_DATA = (Package, OpeningHour, Guest, Payment)
# The README gives it to every reader, so it may not open an account on a reachable database
PUBLISHED_PASSWORD = "@HelloFriend2027"


def confirm_database() -> None:
    """Show which database gets the data, and stop unless its name is typed."""
    url = get_engine().url
    print(f"Demo data goes into {url.database} on {url.host}. There is no command to remove it.")
    if input(f"Type {url.database} to continue: ").strip() != url.database:
        raise SystemExit("Stopped. Nothing was added.")


async def refuse_used_database(session: AsyncSession) -> None:
    """Stop when the tables are missing, or when the gym has data of its own."""
    for model in GYM_DATA:
        name = model.__table__.fullname
        if await session.scalar(text("SELECT to_regclass(:name)::text"), {"name": name}) is None:
            raise SystemExit("Stopped: no tables yet. Run `alembic upgrade head` first.")
        if await session.scalar(select(exists().select_from(model))):
            raise SystemExit(f"Stopped: {name} already has data. Nothing was added.")


def refuse_published_password(password: SecretStr) -> None:
    """Stop when the password is the one in the README."""
    if password.get_secret_value() == PUBLISHED_PASSWORD:
        raise SystemExit("Stopped: that password is in the README. Choose another one.")
