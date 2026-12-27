from contextvars import ContextVar
from dataclasses import dataclass, field
from uuid import UUID, uuid4

# Who made a change when nobody is signed in: a public form, a webhook or a job. Not a `users` row
SYSTEM_ACTOR_ID = UUID("00000000-0000-0000-0000-000000000001")


@dataclass(frozen=True, slots=True)
class Actor:
    id: UUID
    session_id: UUID
    roles: frozenset[str]


@dataclass(slots=True)
class RequestContext:
    """What is known about the current request. `actor` is set once its token is accepted."""

    method: str
    path: str
    source_ip: str | None
    user_agent: str | None
    request_id: UUID = field(default_factory=uuid4)
    actor: Actor | None = None


request_context: ContextVar[RequestContext | None] = ContextVar("request_context", default=None)


def current_actor_id() -> UUID:
    """Return the signed-in user's id, or the system id when nobody is signed in."""
    context = request_context.get()
    return context.actor.id if context and context.actor else SYSTEM_ACTOR_ID
