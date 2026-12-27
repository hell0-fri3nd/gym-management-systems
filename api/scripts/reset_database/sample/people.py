from dataclasses import dataclass
from datetime import datetime

from sqlalchemy import select
from sqlalchemy.ext.asyncio import AsyncSession

from app.core.security import Role
from app.identity.users.models import User


@dataclass(frozen=True, slots=True)
class People:
    staff: User
    coach: User
    member: User


async def load_people(session: AsyncSession, joined_at: datetime) -> People:
    """Return the sample accounts, as if they were created at `joined_at`."""
    emails = {role: f"{role.value}@example.com" for role in Role}
    rows = await session.scalars(select(User).where(User.email.in_(emails.values())))
    users = {user.email: user for user in rows}
    for user in users.values():
        user.created_at = joined_at
    member = users[emails[Role.MEMBER]]
    member.consented_at = joined_at
    return People(staff=users[emails[Role.STAFF]], coach=users[emails[Role.COACH]], member=member)
