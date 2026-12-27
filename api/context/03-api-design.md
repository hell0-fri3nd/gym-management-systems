# API design

## Resources

| Rule | Example |
|------|---------|
| Every path starts with the version | `/api/v1/...` |
| Resources are plural nouns in kebab-case | `/api/v1/purchase-orders` |
| One resource by its id | `/api/v1/purchase-orders/{order_id}` |
| A child resource under its parent, one level deep at most | `/api/v1/purchase-orders/{order_id}/lines` |
| An action that is not CRUD is a sub-resource, named as a verb | `POST /api/v1/purchase-orders/{order_id}/approve` |
| No verbs in resource paths | not `/api/v1/getOrders` |
| JSON fields are `snake_case` | `created_at`, `order_id` |
| Ids are UUIDs | `"id": "0f8c..."` |
| Times are ISO 8601 in UTC | `"2026-01-31T09:30:00Z"` |

## Methods and status codes

| Method | Use | Success |
|--------|-----|---------|
| `GET` | Read one or a list | `200` |
| `POST` | Create, or perform an action | `201` with `Location`, or `200` for an action |
| `PATCH` | Partial update | `200` with the updated resource |
| `PUT` | Full replace — only where a resource is always sent whole | `200` |
| `DELETE` | Delete the row; its `audit_events` row keeps who and when | `204` |

| Status | When |
|--------|------|
| `400` | The request is malformed |
| `401` | No token, or an invalid or expired token |
| `403` | Valid token, but not allowed |
| `404` | Not found — or not visible to this user. Never `403` for a record they may not know exists |
| `409` | Conflicts with the current state: a duplicate, or a state that does not allow the action |
| `422` | Valid shape, invalid values (Pydantic validation) |
| `429` | Rate limit reached |
| `500` | Unexpected. The body never contains a stack trace or internal detail |

## Error shape

One shape for every error, everywhere:

```json
{
  "error": {
    "code": "purchase_order_not_found",
    "message": "Purchase order not found.",
    "details": [{ "field": "order_id", "issue": "does not exist" }],
    "request_id": "7d3c..."
  }
}
```

- `code` is stable, `snake_case`, and safe for a client to branch on
- `message` is safe to show a user
- `details` is optional; for `422`, one entry per invalid field
- `request_id` matches the `X-Request-ID` response header and the log entry

## Lists

Every list endpoint is paginated:

```
GET /api/v1/purchase-orders?page=1&size=20&sort=-created_at&status=open
```

```json
{ "items": [], "page": 1, "size": 20, "total": 0 }
```

- `size` defaults to 20 and is capped at 100
- `sort` names a field; a leading `-` means descending. Only whitelisted fields sort
- Filters are plain query parameters named after the field

## Non-negotiable features of every endpoint

1. Requires a valid access token, except `GET /api/v1/health`, `POST` to `/auth/sign-in`,
   `/auth/refresh`, `/auth/refresh/pin` and `/auth/sign-out`, and the endpoints marked Public
2. Checks permission in the service before acting, not only in the router
3. Takes and returns Pydantic models — `response_model` is always declared, except on an SSE stream
4. Never returns a SQLAlchemy model or an internal id the client does not need, and never a
   token except from the endpoints named under Authentication endpoints
5. Writes an `audit_events` row on create, update, delete and named actions
6. Sends `X-Request-ID`, a UUID, on every response
7. Is documented in OpenAPI with a summary and its error responses

## Adding a domain or a resource

A new domain:

1. Create `app/<domain>/` with `__init__.py` (`from .api import ROUTERS`) and
   `api.py` (`ROUTERS = [...]`)
2. Name it as a plural `snake_case` noun: `procurement` is a domain, `purchase_orders` a resource
3. Mount its `ROUTERS` in `app/main.py` under `/api/v1`
4. Add it to [00-project-overview.md](../../context/00-project-overview.md) — Domains

A new resource inside a domain:

1. Create `app/<domain>/<resource>/` with `__init__.py`, `router.py`, `schemas.py`,
   `services.py`, `dependencies.py`, `models.py` — see [01-architecture.md](01-architecture.md)
2. The router declares its own path, the kebab-case form of the resource:
   `APIRouter(prefix="/purchase-orders", tags=["purchase-orders"])` →
   `/api/v1/purchase-orders`
3. Add the router to the domain's `ROUTERS` in `api.py`
4. `__init__.py` exports the router, service, schemas and dependencies in `__all__` — not the models
5. Tables inherit `AuditBase` from `core/models.py` and set `__tablename__`; names follow
   [04-schema.md](04-schema.md). Import the models in `alembic/env.py`
6. Raise the exceptions in `core/exceptions.py`; add a mapping in `core/errors.py` only for a new kind
7. Write the Alembic revision for its tables. Do not run it — see [AGENTS.md](../../AGENTS.md)

## Authentication endpoints (every project, non-negotiable)

| Method | Path | Takes | Returns |
|--------|------|-------|---------|
| `POST` | `/api/v1/auth/sign-in` | `identifier`, `password` | `200` with both tokens and their expiry; `401` `invalid_credentials` |
| `POST` | `/api/v1/auth/refresh` | `refresh_token` | `200` with a new access token and its expiry; `401` `invalid_refresh_token`, or `pin_required` for an account with a PIN |
| `POST` | `/api/v1/auth/refresh/pin` | `refresh_token`, `pin` | The same `200`; `401` `invalid_refresh_token`, `invalid_pin`, or `pin_locked` after 5 wrong tries |
| `POST` | `/api/v1/auth/sign-out` | `refresh_token` | `204`, also when the token is not valid. Records the sign-out; the web app deletes the cookies |
| `GET` | `/api/v1/auth/me` | the access token | `200` with the user's id, email, name and roles |

Only sign-in, the two refresh endpoints, `PATCH /users/me/password` and `DELETE /users/me/sessions`
ever return a token, always with `Cache-Control: no-store`. The API never
sets a cookie: that is the web app's job. Account creation and password reset follow Sign-in
and accounts in [01-product-requirements.md](../../context/01-product-requirements.md), under Endpoints.

## Endpoints
<!-- open: per domain — method, path, what it does, who may call it -->
Paths are under `/api/v1`. "Signed in" is every role; "own" is enforced by the service.

| Method | Path | Does | Allowed roles |
|--------|------|------|---------------|
| `POST` | `/auth/password-links`, `/auth/password` | Send a link; set a password with it (FR-1) | Public |
| `PATCH` | `/users/me`, `/users/me/password`, `/users/me/pin` | Own profile; a password change returns a new token pair (FR-3, FR-31) | Signed in |
| `GET` `DELETE` | `/users/me/sessions` | Where the person signed in, from `audit_events`; sign out everywhere else, which returns a new token pair (FR-3) | Signed in |
| `GET` `POST` `PATCH` | `/users`, `/users/{id}` | Accounts, roles, a coach's specialty, turn off, reset PIN (FR-4) | Admin |
| `GET` `POST` | `/members` | Search; register with package and payment (FR-5, FR-6) | Staff, Admin |
| `GET` `PATCH` | `/members/{id}` | Profile; `{id}` is the user's id (FR-7) | Staff, Admin; `GET` own |
| `GET` `POST` | `/members/{id}/memberships` | History; renew with payment (FR-9) | Staff, Admin; `GET` own |
| `GET` `POST` | `/members/{id}/coaching-packs` | Packs and sessions left; sell one with its coach and payment (FR-20) | Staff, Admin; `GET` own |
| `PATCH` | `/coaching-packs/{id}` | Change the coach (FR-21) | Admin |
| `POST` | `/members/{id}/remind` | Send a reminder now (FR-24) | Staff, Admin |
| `GET` | `/memberships?status=` | Renewal list (FR-10) | Staff, Admin |
| `GET` `POST` `PATCH` | `/packages`, `/packages/{id}` | Packages, each with a `kind`: `day_pass`, `membership`, `coaching`; writes take the password (FR-8) | Signed in; writes Admin |
| `GET` `POST` | `/payments` | List; record (FR-11) | Staff, Admin |
| `POST` | `/payments/{id}/cancel` | Admin password and reason (FR-12) | Admin; Staff with an Admin's password |
| `POST` | `/public/visits` | Send the form; returns a visit code (FR-14) | Public |
| `GET` `POST` | `/public/visits/current`, `/public/visits/current/check-out` | This phone's visit, by its code (FR-14) | Public |
| `GET` | `/public/visits/current/events` | SSE: `changed` when this phone's visit changes, by its code (FR-14) | Public |
| `GET` | `/public/gym-status` | Open or closed, how busy, peak hours (FR-18) | Public |
| `GET` `POST` | `/visits/current`, `/visits/current/cancel`, `/visits/current/check-out` | Own open visit; ask Staff to check in; cancel the request; check out (FR-15) | Member own |
| `GET` | `/visits/current/events` | SSE: `changed` when the member's own open visit changes (FR-15) | Member own |
| `GET` `POST` | `/visits` | Waiting, done today, history; check in by name or walk-in (FR-16, FR-17) | Staff, Admin; `GET` own |
| `POST` | `/visits/{id}/check-in`, `/check-out`, `/undo` | Settle a visit; `{id}` is its `visit_id`. `check-in` may name the member a guest turned out to be (FR-16) | Staff, Admin |
| `GET` | `/visits/events` | SSE: `changed` when any visit changes, to read the Waiting list again (FR-16) | Staff, Admin |
| `GET` | `/visits/summary` | Totals and streak (FR-17) | Member own |
| `GET` `PUT` | `/opening-hours` | Hours and holidays (FR-26) | Signed in; `PUT` Admin |
| `GET` | `/coaches`, `/coaches/{id}/slots` | Coaches and open times (FR-20) | Signed in |
| `GET` `PUT` | `/coaches/me/availability` | Own times (FR-19) | Coach |
| `GET` | `/coaches/me/clients` | Clients, sessions left (FR-21) | Coach |
| `GET` `POST` | `/coaching-sessions` | List; reserve (FR-20, FR-21) | Signed in, own; Staff, Admin all |
| `POST` | `/coaching-sessions/{id}/cancel`, `/complete`, `/miss` | Change state (FR-20, FR-21) | Cancel: as above; others own Coach |
| `GET` `POST` | `/notifications`, `/notifications/read`, `/notifications/{id}/dismiss` | Bell (FR-23) | Signed in, own |
| `POST` `DELETE` | `/push-subscriptions` | Phone alerts (FR-23) | Signed in, own |
| `GET` `PUT` `POST` | `/reminder-settings`, `/reminder-settings/test` | Reminders (FR-22) | Admin |
| `GET` `POST` `PATCH` `DELETE` | `/messenger/connection`, `/messenger/connection/test` | Page and assistant (FR-25) | Admin |
| `GET` | `/messenger/conversations` | Handled and waiting (FR-25) | Staff, Admin |
| `GET` `POST` | `/messenger/webhook` | Facebook verifies; sends messages (FR-26) | Public, signed |
| `POST` | `/calculations/bmi`, `/calculations/tdee` | Compute, save nothing (FR-27) | Signed in |
| `GET` `PUT` `DELETE` | `/users/me/body-measurement` | Height and weight (FR-28) | Signed in, own |
| `GET` | `/reports/dashboard`, `/sales`, `/attendance` | Reports, with sales per staff member; `format=csv` (FR-29) | Admin; dashboard by role |
| `GET` | `/audit-events` | Activity log (FR-30) | Admin |
