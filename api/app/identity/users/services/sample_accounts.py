from typing import Any

from pydantic import SecretStr
from sqlalchemy import or_
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.audit import AuditEntry, record
from app.core.clock import utc_now
from app.core.config import get_settings
from app.core.exceptions import PermissionDeniedError
from app.core.security import Role, hash_password

from .._queries import select_users
from .._writes import insert_user
from ..actions import IdentityAction
from ..models import User
from ..values import SampleAccount
from ._account_numbers import next_account_number
from ._sample_people import SAMPLE_PEOPLE, SPECIALTY, member_columns


class SampleAccountService:
    """Creates sample accounts to develop with or to demo, from the command line only."""

    def __init__(self, session: AsyncSession) -> None:
        self.session = session

    async def create(self, password: SecretStr, staff_pin: SecretStr) -> list[SampleAccount]:
        """Create the accounts that are missing, in one transaction. Never changes one.

        Raises `PermissionDeniedError` outside development.
        """
        if not get_settings().is_development:
            raise PermissionDeniedError("development")
        return await self._create(SAMPLE_PEOPLE, password, staff_pin)

    async def create_demo(self, password: SecretStr, staff_pin: SecretStr) -> list[SampleAccount]:
        """Create the missing accounts in any environment, without the Admin.

        A shared demo password must never open an account that can do everything.
        """
        people = {role: who for role, who in SAMPLE_PEOPLE.items() if role is not Role.ADMIN}
        return await self._create(people, password, staff_pin)

    async def _create(
        self, people: dict[Role, dict[str, Any]], password: SecretStr, staff_pin: SecretStr
    ) -> list[SampleAccount]:
        secrets = {
            "password_hash": await hash_password(password.get_secret_value()),
            "password_changed_at": utc_now(),
        }
        pin_hash = await hash_password(staff_pin.get_secret_value())
        results = []
        for role, person in people.items():
            if is_created := not await self._exists(person):
                extra = {"pin_hash": pin_hash} if role is Role.STAFF else {}
                await self._add(role, person | secrets | extra)
            results.append(SampleAccount(role=role, email=person["email"], is_created=is_created))
        await self.session.commit()
        return results

    async def _exists(self, person: dict[str, Any]) -> bool:
        is_same = or_(
            User.email == person["email"], User.contact_number == person["contact_number"]
        )
        statement = select_users().where(is_same).limit(1)
        return (await self.session.execute(statement)).first() is not None

    async def _add(self, role: Role, values: dict[str, Any]) -> None:
        is_member = role is Role.MEMBER
        if role is Role.COACH:
            values["specialty"] = SPECIALTY
        if is_member:
            values |= member_columns(await next_account_number(self.session))
        user = User(**values)
        await insert_user(self.session, user, [role])
        entry = AuditEntry(
            action=IdentityAction.CREATE_MEMBER if is_member else IdentityAction.CREATE_USER,
            target_type="users",
            target_id=user.id,
            target_label=user.name,
            changes={"roles": {"before": [], "after": [role]}},
        )
        record(self.session, entry)
