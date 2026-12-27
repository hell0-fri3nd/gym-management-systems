"""Create the first Admin: `python -m app.identity.create_admin`, after the migrations."""

from typing import Literal

from app.identity._command_line import ask, ask_password, open_session, run
from app.identity.users import (
    ContactNumber,
    EmailAddress,
    FirstAdminService,
    NewAdmin,
    PersonName,
)


async def create_admin() -> None:
    async with open_session() as session:
        service = FirstAdminService(session)
        await service.refuse_when_admin_exists()
        await session.rollback()
        new = NewAdmin(
            name=ask("Full name", PersonName),
            contact_number=ask("Contact number, 11 digits", ContactNumber),
            email=_ask_email(),
            password=ask_password("Password, at least 12 characters"),
        )
        await service.create(new)
    print("The Admin account is ready. Sign in with the contact number or email.")


def _ask_email() -> str | None:
    return ask("Email, or Enter to skip", EmailAddress | Literal[""]) or None


if __name__ == "__main__":
    run(create_admin)
