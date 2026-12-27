# API architecture

## Architecture setup

How the project is set up from an empty folder, and how it is run and checked day to day.
These steps are for a person. An agent writes the files and **does not run** the commands —
see [AGENTS.md](../../AGENTS.md).

<!-- open: numbered steps with the exact commands — package manager and Python version, dependencies, the order to write core/, environment file, local database, migrations, running in development and production, the checks before a change is done -->
1. Install Python 3.12+ and Poetry 2.2+; `poetry install` from `pyproject.toml`, commit `poetry.lock`. Add a library with `poetry add`
2. Write `core/`: `config`, `models`, `database`, `exceptions`, `errors`, `security`, `audit`, `pagination`
3. Copy the root `.env.example` to `.env`, one file for the database, the API and the web app. Create `JWT_SECRET` with `openssl rand -hex 32`, one per environment, never committed
4. `docker compose up -d` for PostgreSQL (default)
5. `poetry run alembic upgrade head`. A new revision: `poetry run alembic revision --autogenerate -m "<what changes>"`
6. Step 5 creates the first Admin from `ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env`, when no account has that email. Left empty, create one with `poetry run python -m app.identity.create_admin`, which asks for the password
7. `poetry run uvicorn app.main:app --reload --port 4816 --timeout-graceful-shutdown 3`; in production `uvicorn app.main:app --host 0.0.0.0 --port 8000 --timeout-graceful-shutdown 3`. Without the last option a restart waits for open live-update streams
8. Before a change is done: `poetry run ruff format`, `poetry run ruff check`, `poetry run pytest`

## Project-specific decisions
<!-- open: decisions that differ from or add to the sections below — the ORM if not SQLAlchemy, background jobs, caching, file storage, external clients -->
| Concern | Decision | Reason |
|---------|----------|--------|
| Sign-in | `/auth/sign-in` takes `identifier` (email or contact number) in place of `email` | FR-1 |
| Token signing | HS256 with one secret, `JWT_SECRET`. Only the API signs and checks tokens. Changing it signs everyone out | Owner's decision: simple to generate |
| Refresh token | A signed JWT, kept only in the web app's `HttpOnly` cookie. No `refresh_tokens` table, so one session cannot be ended by itself | Owner's decision |
| PIN | Any role may set one. Renews the access token of someone already signed in. It never signs anyone in by itself | FR-2, FR-31 |
| Database schemas | One PostgreSQL schema per domain: `identity.users`. No foreign key crosses a domain; the service asks the other domain's service whether an id exists | Owner's decision |
| Members | Columns on `identity.users`, not a table. A member's id is the user's id | Owner's decision, for now |
| Visits | No table: worked out from `visit.*` events in `audit_events`. A visit's id is the `visit_id` in `changes` | Owner's decision |
| `memberships.cancelled_at` | Repeats the payment's, set in the same transaction | An exclusion constraint cannot read another table |
| Live updates | Server-sent events (SSE). Saving a `visit.*` event sends PostgreSQL `NOTIFY` in the same transaction; each API process listens on one connection and passes it to its open streams. An event says only `changed`, with no data, and a stream ends after 5 minutes so the browser opens it again with a valid token | Owner's decision. FR-14, FR-16. Works with more than one process, with no broker to run |
| Public endpoints | Those marked Public in [03](03-api-design.md) need no JWT | FR-14, FR-18, FR-26 |
| Facebook | Calls `/messenger/webhook` directly; the only path open to the internet | FR-26 |
| Outside calls | One client each for Facebook, text, email, push, with a timeout. A failure is recorded, never undoes the business change | Integrations |
| Days and hours | Counted in `Asia/Manila`; stored in UTC | Business rules (peso, GCash) |
| Status, peak hours | Computed by query, never stored | Business rules |

Job runner, providers, token issuer and audience:
_To be defined._

## Stack

| Concern | Choice |
|---------|--------|
| Language | Python 3.12+ |
| Framework | FastAPI |
| Database | PostgreSQL |
| Tables and queries | SQLAlchemy 2.0 (`Mapped` models, `select`, `AsyncSession`); SQLModel only when chosen under Project-specific decisions |
| Database driver | `asyncpg`: `AsyncSession` needs an async driver |
| Migrations | Alembic |
| Validation and settings | Pydantic v2, `pydantic-settings` |
| Tokens and passwords | PyJWT, `argon2-cffi`. The API issues and validates its own tokens |
| Tests | `pytest`, `httpx` |

Another library may be added when the stack does not cover a need. Add it to the table
above with the reason, in the same change that introduces it.

## Style: a modular monolith, domain driven and layered

One deployable application. Inside it, the code is split by **domain** — a bounded area of
the business (`identity`, `procurement`, `billing`). A domain holds one or more
**resources** — the things its endpoints expose (`purchase_orders`, `suppliers`). Each
resource is split into **layers**.

```
HTTP ─▶ router ─▶ service ─▶ model (SQLAlchemy) ─▶ PostgreSQL
          │          │
       schemas    business rules
          │
     dependencies
```

| Layer | File | Does | Never |
|-------|------|------|-------|
| Router | `router.py` | Declares endpoints, takes schemas and dependencies, calls one service method, returns a schema | Business logic, queries, session use |
| Schemas | `schemas.py` | Pydantic classes for every request and response | Database access |
| Service | `services.py` | Service classes: business rules, use cases and queries for this resource; owns the transaction | HTTP types (`Request`, `HTTPException`) |
| Dependencies | `dependencies.py` | Dependency classes for `Depends`: the service, permission checks, filters, the current resource by id | Business rules |
| Model | `models.py` | SQLAlchemy models for this resource | Logic beyond the mapping |

Rules:

1. A layer calls only the layer below it. A router never touches the session or a model
2. **A resource is used from outside only through its package `__init__.py`** — its public
   surface, listed in `__all__`. Never import another resource's `models`, or reach into its
   files. Another domain calls the resource's service, never its tables
3. Services raise the exceptions in `core/exceptions.py`. They are mapped to HTTP errors
   once, in `core/errors.py`, never in a service
4. The session comes from a dependency; a service commits once per use case
5. Shared needs — used by two or more domains — move to `core/`

## Folder structure

```
api/
├── context/                     # these context documents
├── pyproject.toml
├── alembic.ini
├── alembic/
│   ├── env.py                   # imports every resource's models so autogenerate sees them
│   └── versions/
├── app/
│   ├── main.py                  # create_app(): mounts every domain's ROUTERS under /api/v1
│   ├── core/
│   │   ├── config.py            # Settings (pydantic-settings), read once
│   │   ├── database.py          # engine, get_session, SessionDep
│   │   ├── security.py          # tokens, password hashing, CurrentUser from the token's claims
│   │   ├── exceptions.py        # NotFoundError, ConflictError, PermissionDeniedError ...
│   │   ├── errors.py            # exception → HTTP error mapping
│   │   ├── audit.py             # the one writer of audit_events
│   │   ├── pagination.py        # Page[T], PageParams
│   │   └── models.py            # Base with the naming convention; AuditBase: the audit columns; AuditEvent
│   └── <domain>/                # identity, billing ... directly in app/, beside core/
│       ├── __init__.py          # from .api import ROUTERS
│       ├── api.py               # ROUTERS = [<resource>_router, ...]
│       └── <resource>/
│           ├── __init__.py      # public surface: router, services, schemas, dependencies (__all__)
│           ├── router.py        # endpoints
│           ├── schemas.py       # Pydantic classes
│           ├── services.py      # service classes
│           ├── dependencies.py  # dependency classes
│           └── models.py        # SQLAlchemy models
└── tests/
    ├── unit/<domain>/<resource>/
    └── integration/<domain>/<resource>/
```

Naming: domains and resources are plural `snake_case` folders. A resource's router declares
its own path in kebab-case — `APIRouter(prefix="/purchase-orders", tags=["purchase-orders"])`
— and `main.py` mounts it under `/api/v1`.

Adding a domain or a resource is described in [03-api-design.md](03-api-design.md).

## When a file outgrows one responsibility

A layer file starts as one module. It becomes a **package with one module per
responsibility** as soon as any of these is true:

1. It holds **more than one class** — two service classes, two dependency classes
2. Its functions or methods serve **more than one responsibility** — submitting an order
   and approving it are two, even inside one class
3. It passes **100 lines** — about 1,000 tokens, so an agent can read one responsibility
   whole and cheaply. Aim well under it; 100 is the maximum, not the target

One responsibility is one business rule or use-case group a person would name on its own:
`submission`, `approval`, `cancellation`, `receiving`. Not a technical grouping like `helpers` or `utils`.

```
purchase_orders/
├── __init__.py
├── router.py
├── schemas.py
├── models.py
├── dependencies.py
└── services/
    ├── __init__.py          # from .submission import SubmissionService; from .approval import ApprovalService; __all__
    ├── submission.py        # SubmissionService: draft, submit, withdraw
    └── approval.py          # ApprovalService: approve, reject
```

Rules:

- One responsibility per module, named after it in `snake_case`: `services/submission.py`,
  `services/approval.py`. One class per module, named after it: `SubmissionService`, `ApprovalService`
- The package `__init__.py` re-exports every public class and lists it in `__all__`, so
  callers keep importing `from .services import ApprovalService` — splitting never changes an import
- Modules in one package do not import each other's internals. Shared logic between them
  moves to a `_shared.py` module in that package, or to `core/` when another resource needs it
- The same rule applies to `schemas.py` → `schemas/`, `dependencies.py` → `dependencies/`,
  `router.py` → `routers/` and `models.py` → `models/`
- When the responsibilities are really separate resources — own endpoints, own tables —
  make a new resource instead of a package

## Configuration

- All configuration comes from environment variables through one `Settings` class in
  `core/config.py`. Nothing reads `os.environ` directly
- Secrets — such as the database URL — come only from the environment, never from code or a
  committed file. The root `.env` is gitignored; `.env.example` lists every variable with no values
- The token settings — the issuer, the audience and the secret — are
  environment variables too, named `JWT_...`, one set per environment

## Authentication

The API signs users in and issues both tokens. The Next.js app in `web/` keeps them in
`HttpOnly` cookies and is the API's only client: the browser never calls the API and never
sees a token.

```
browser ─(httpOnly cookies)─▶ web ─(Authorization: Bearer)─▶ API
                                                             ├─ issues and renews tokens
                                                             └─ validates the access token on every request
```

| Token | Form | Lifetime | Stored by the API |
|-------|------|----------|-------------------|
| Access | JWT, HS256 | 15 minutes | No |
| Refresh | JWT, HS256 | 7 days from sign-in | No |

- Users, roles, passwords and PINs belong to the `identity` domain. Token and password
  functions are in `core/security/`
- Both carry `sub`, the user id (it fills `created_by` and `updated_by`), `sid`, a random id
  made at sign-in, and `type`, `access` or `refresh`. Only the access token carries `roles`
- **Refresh:** checks the refresh token, then returns a new access token. The refresh token
  itself stays the same until it expires, so the user signs in again after 7 days
- **A refresh token is refused** when the account is turned off, or when it was issued before
  the user's `password_changed_at` or `sessions_ended_at`. Compare in whole seconds, as `iat` does
- **PIN:** whoever has a PIN cannot refresh silently: `/auth/refresh` answers `401`
  `pin_required`, and `/auth/refresh/pin` takes the refresh token and the PIN together. Everyone
  else refreshes silently
- **Sign-out** deletes the web app's cookies. The API only records it: a copied refresh token
  works until it expires or is refused by the rule above
- **"Sign out everywhere else"** sets `sessions_ended_at`; a password change sets
  `password_changed_at`. Both return a new pair, so the current device stays signed in
- **A role change** takes effect at the next refresh, which reads the roles again. An access
  token already issued works until it expires, at most 15 minutes
- The endpoints are in [03-api-design.md](03-api-design.md), the tables in
  [04-schema.md](04-schema.md), the rules in [05-security.md](05-security.md)
