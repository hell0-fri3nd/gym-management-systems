from dataclasses import dataclass, field
from datetime import date, datetime
from uuid import UUID

from sqlalchemy import Select


@dataclass(frozen=True, slots=True, kw_only=True)
class UserSummary:
    """What other resources and domains may know about a person."""

    id: UUID
    name: str
    email: str | None
    contact_number: str
    account_number: str | None
    specialty: str | None
    is_active: bool
    roles: frozenset[str]
    reminders_stopped_at: datetime | None
    last_seen_at: datetime | None
    created_at: datetime


@dataclass(frozen=True, slots=True, kw_only=True)
class UserCredentials:
    """What signing in and set-password links check. Never leaves the identity domain."""

    id: UUID
    name: str
    email: str | None
    contact_number: str
    roles: frozenset[str]
    is_active: bool
    password_hash: str | None = field(repr=False)
    password_changed_at: datetime | None
    pin_hash: str | None = field(repr=False)
    sessions_ended_at: datetime | None


@dataclass(frozen=True, slots=True, kw_only=True)
class NewMember:
    """A person being registered. `consented_at` is when they agreed to the privacy notice."""

    name: str
    contact_number: str
    email: str
    birth_date: date
    emergency_contact_name: str
    emergency_contact_number: str
    consented_at: datetime


@dataclass(frozen=True, slots=True, kw_only=True)
class MemberProfile:
    id: UUID
    account_number: str
    name: str
    contact_number: str
    email: str | None
    birth_date: date
    emergency_contact_name: str
    emergency_contact_number: str
    consented_at: datetime
    is_active: bool
    created_at: datetime


@dataclass(frozen=True, slots=True, kw_only=True)
class MemberSearch:
    """Which members to list. `within` is a subquery of the ids to keep."""

    text: str | None
    within: Select[tuple[UUID]] | None
    sort: str | None
    offset: int
    limit: int


@dataclass(frozen=True, slots=True, kw_only=True)
class SampleAccount:
    """What the sample accounts command did for one role."""

    role: str
    email: str
    is_created: bool
