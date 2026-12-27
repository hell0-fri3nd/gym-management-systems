# API security

Built against the **OWASP API Security Top 10 (2023)**. Each risk has the rule this
codebase follows.

## OWASP API Top 10

| Risk | Rule |
|------|------|
| API1 Broken object level authorization | Every query for a record is scoped to what the current user may see. Fetching by id alone is never enough; the service checks ownership or permission before returning or changing it |
| API2 Broken authentication | JWT validated on every request, refresh tokens checked against the account, passwords hashed with Argon2id, sign-in rate limited (below) |
| API3 Broken object property level authorization | Input models use `extra="forbid"` and never accept `id`, audit columns, `role`, or other server-owned fields. Read models list exactly the fields a caller may see |
| API4 Unrestricted resource consumption | Pagination capped at 100. Request body size limited. Rate limits on expensive endpoints. Timeouts on every outbound call |
| API5 Broken function level authorization | Every endpoint declares the permission it needs. Admin endpoints are separate routes with their own permission, never a flag in the body |
| API6 Unrestricted access to sensitive business flows | Flows that can be abused — approval, payment — have rate limits and are audited |
| API7 Server side request forgery | The API never fetches a URL taken from a request. Outbound hosts are an allow list in settings |
| API8 Security misconfiguration | Debug off and docs (`/docs`, `/redoc`) disabled outside development. CORS is off: browsers never call the API. Security headers set. Errors never show a stack trace |
| API9 Improper inventory management | Every route is versioned under `/api/v1` and appears in OpenAPI. A retired version is removed, not left running |
| API10 Unsafe consumption of APIs | Responses from external APIs are parsed into Pydantic models and treated as untrusted input |

## Tokens and passwords — always

Every request except `GET /api/v1/health`, `POST /api/v1/auth/sign-in`, `/refresh`,
`/refresh/pin` and `/sign-out`, and the endpoints marked Public in
[03-api-design.md](03-api-design.md), passes through `get_current_user` in `core/security.py`, which:

1. Reads `Authorization: Bearer <token>`. Missing → `401`
2. Decodes with PyJWT, passing the expected algorithm explicitly:
   `jwt.decode(token, secret, algorithms=["HS256"], audience=..., issuer=...)` — never
   `algorithms` taken from the token header, never `alg: none`
3. Requires `exp`, `iat`, `sub`, `sid`, `type`, `iss`, `aud`; rejects an expired, not-yet-valid,
   or wrong issuer or audience token, and any whose `type` is not `access` → `401`
4. Builds `CurrentUser` from the claims — `sub` as the id, `roles` as the roles
5. Logs every rejection to `audit_events` as `access.denied`, without the token

**Secret.** HS256 with `JWT_SECRET`: random, at least 32 characters, one per environment, from the
environment. It never leaves the API, `web/` included: whoever has it can sign a token as anyone.
Changing it refuses every token already issued, so everyone signs in again.

**Refresh tokens.** Signed like access tokens, with `type` `refresh`, and accepted only by the
refresh and sign-out endpoints. Nothing is stored, so every refresh reads the user and refuses the token
when the account is turned off or the token is older than `password_changed_at` or
`sessions_ended_at`. Accepted risk: the API cannot notice a copied refresh token or end one
session. It works until it expires, unless the person changes their password or signs out everywhere else.

**Passwords.** Hashed with Argon2id (`argon2-cffi`). At least 12 characters, no composition
rules, refused when on a list of common passwords. Never logged or returned.

**Sign-in.** An unknown email, a wrong password and an inactive account give the same `401` in
the same time: a dummy hash is checked when the user does not exist. Limited per account and per
client address. Every sign-in, failure, refresh failure and sign-out goes to `audit_events`.

**Client address.** Every request comes from `web/`, so `X-Forwarded-For` is trusted only from
its known addresses. Without that, limits and logs would see one client.

## Input and data

- SQL only through SQLAlchemy `select` expressions or bound parameters — never an f-string in a query
- Every input validated by Pydantic before it reaches a service
- File uploads: size limit, content type checked by content not by name, stored outside the
  web root under a generated name
- Personal data returned only to those who need it; never logged, except the actor and
  client fields of `audit_events`

## Secrets

- From the environment only, through `Settings`. Never in code, a committed file, a log, or
  an error message
- The root `.env` is gitignored. `.env.example` has every variable and no values

## Logging

- Every security event and every change to business data goes to `audit_events` — see [04-schema.md](04-schema.md)
- Never log a password, token, key, full card number, or the `Authorization` header
- Every log line carries the `request_id`

## Headers and transport

- HTTPS only outside local development
- No CORS headers. The only client is the server side of `web/`. Where the network allows it,
  the API is not reachable from the internet
- Responses: `X-Content-Type-Options: nosniff`, `Cache-Control: no-store` on authenticated
  responses, no `Server` version banner

## Project-specific security
<!-- open: requirements beyond the above — regulated data, retention, extra roles, external identity provider -->
- **PIN:** renews access only together with that person's valid refresh token, and never signs anyone
  in by itself. Hashed like a password. After 5 wrong tries in a row, counted from `audit_events`, it
  is locked for that person until they sign in with their password (FR-2). Setting the first PIN needs
  only the session; changing one needs the password in that request (FR-31)
- **Password again:** price changes, payment cancellation and Facebook disconnection check an Admin's
  password in that request, even with a valid token. Rate limited and audited (Business rules)
- **Attendance page:** the same answer and timing for an unknown email, a guest, a name that
  doesn't match and a number saved for someone else. Never returns membership or contact details.
  Limited per email and client address (FR-14)
- **Visit code:** 256-bit random, stored as a hash, worthless after check-out. It alone allows a
  public check-out (FR-14)
- **Live updates:** an event carries no name, id or state; the page reads the data again with its own
  permission. A phone hears only of its own visit. At most 200 streams per process (FR-14, FR-16)
- **Password links:** signed, never stored, once, 24 hours. The link carries the user's id, when it ends
  and an HMAC-SHA256 over both plus the user's `password_hash`, `password_changed_at`, `email` and
  `contact_number`, so setting the password ends every older link. The key is a setting used for nothing
  else. Compare in constant time, and never log a link. Asking for one gives the same answer
  whether or not the account exists (Sign-in and accounts)
- **Consent:** no guest or member is saved without `consented_at` (Data)
- **Health data:** height and weight only when the user ticks the box, returned only to that user,
  hard deleted, never in `changes`, logs or reports (FR-28)
- **Coaches** see only their own clients' name, membership status and sessions left (Data)
- **Facebook:** the webhook's `X-Hub-Signature-256` is checked on the raw body before parsing. The
  Page token stays in the secret store; the table holds a reference (FR-26)
- **Assistant** reads only on-sale packages, opening hours, how busy and free coaching times. It has
  no access to member tables. Message text is untrusted input and is not stored (FR-26)
- **Phone alerts** carry no name, amount, health detail or status (Business rules)

- **Retention:** guest, visit and payment records are kept for good (owner's decision)
