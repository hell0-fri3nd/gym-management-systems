# 01 — Architecture

How the web app is built: stack, folders, how data moves, and how a user stays signed in. How
code is written is in `02-coding-rules.md`, and UI is in `03-design-system.md`. The business
rules, the database and the endpoints belong to [the API](../../api/context/01-architecture.md).

## 1. Architecture Setup

How the project is set up from an empty folder, and how it is run and checked day to day.
These steps are for a person. An agent writes the files and **does not run** the commands —
see [AGENTS.md](../../AGENTS.md).

<!-- open: numbered steps with the exact commands — Node version and package manager, creating the app, adding shadcn/ui and its components, environment file, starting the API first, running in development and production, the checks before a change is done -->
1. Current Node LTS with npm; `npm install` from the committed `package-lock.json` (default)
2. The app was created with `create-next-app`. Add `npx shadcn@latest init`, then the components in
   `docs/ui-ux/Components/Components, what is used.png`
3. Set `API_URL` in the root `.env`, the one file for the database, the API and the web app
4. Start the API, then `npm run dev`. In production `npm run build`, then `npm start`
5. Before a change is done: `npm run lint` and `npx next typegen && npx tsc --noEmit`

## 2. Project-Specific Decisions
<!-- open: decisions that differ from or add to the sections below — where it is hosted, an outside identity provider, live updates, file uploads, analytics, i18n -->
| Concern | Decision | Reason |
|---------|----------|--------|
| Public pages | `/qr`, `/attend`, `/sign-in` and the password pages need no session | FR-14 |
| Visit code | `/attend` keeps it in an `HttpOnly` cookie, deleted at check-out; no name, email or number | FR-14 |
| PIN | `/sign-in/pin` renews the access of anyone with a PIN, already signed in on this device. Without a refresh cookie it redirects to `/sign-in` | FR-2 |
| Onboarding | The sign-in action and the portal layout send an account without a PIN to `/onboarding?step=`; after sign-in it ends at the page asked for. The PIN can't be skipped, the other steps can | FR-31 |
| Live updates | Server-sent events (SSE): `/attend` while waiting, `/check-in`. A `route.ts` beside the page passes the API's stream on, because the browser never calls the API. `useLiveRefresh` listens and calls `router.refresh()` | Owner's decision. FR-14, FR-16 |
| Speed | `/attend` ships minimal client code: 2 seconds on mobile data | Non-functional |
| Camera | `Permissions-Policy: camera=(self)`, for `/scan` | FR-15 |
| Install | `app/manifest.ts` and icons. A service worker only for phone alerts; no offline | FR-23 |
| Charts | shadcn `Chart` on Recharts | FR-18 |
| Dates | Shown in `Asia/Manila`; weeks start on Monday | `docs/ui-ux/` |
| Webhook | Facebook calls the API, not this app | FR-26 |

Hosting:
_To be defined._

## 3. Stack

| Concern | Choice |
|---|---|
| Framework | Next.js, App Router, React Server Components |
| Language | TypeScript, `strict` on |
| UI | shadcn/ui on Tailwind CSS, icons from `lucide-react` |
| Data | The FastAPI app in `api/`, over HTTP, from the server only. No database and no ORM here |
| Session | The API's access and refresh tokens, in `HttpOnly` cookies |
| Validation | zod — the only validator |
| Client state | zustand, for UI state only |
| Toasts | sonner |
| QR codes | `qrcode.react`, `QRCodeSVG` only: a maintained encoder instead of our own |
| Fonts | `next/font` |
| Lint | ESLint with the Next.js presets |

Another library may be added when the stack does not cover a need. Add it to the table
above with the reason, in the same change that introduces it.

## 4. Folder Structure

```
web/
├── context/                    # these context documents
├── next.config.ts              # security headers
├── proxy.ts                    # refreshes the tokens, sets the Content-Security-Policy
├── app/
│   ├── layout.tsx              # root: fonts (next/font), metadata, <Toaster />
│   ├── globals.css             # tokens: the source of truth for color and fonts
│   ├── not-found.tsx
│   ├── (auth)/                 # signing in: sign-in/, sign-in/pin/ (needs the refresh cookie)
│   ├── (public)/               # no session needed: attend/, qr/
│   └── (protected)/            # needs a session
│       ├── (portal)/           # every screen inside the app shell
│       │   ├── layout.tsx      # the app shell: header, sidebar, tab bar
│       │   └── check-in/       # one plain folder per page, named after its URL
│       │       ├── page.tsx    # Server Component
│       │       ├── loading.tsx # skeleton in the page's shape
│       │       ├── error.tsx   # plain cause + an action
│       │       ├── _components/ # components only this page uses — not a route
│       │       └── _lib/       # helpers only this page uses — not a route
│       └── onboarding/         # after sign-in without a PIN: signed in, no app shell
├── actions/                    # Server Actions, <resource>.ts; auth.ts: sign in, sign out
├── data/                       # server only: the one place that calls the API
│   ├── api-client.ts           # apiFetch(): base URL, token, request id, errors, zod parsing
│   └── <resource>.ts           # noteData.list(), noteData.get() ...
├── components/
│   ├── ui/                     # shadcn primitives, as generated — never hand-edited
│   └── custom/                 # custom- components used by two or more separate pages
├── stores/                     # zustand stores: UI state only
├── types/                      # zod schemas matching the API's, and the types inferred from them
├── lib/
│   ├── env.ts                  # environment variables, parsed once
│   ├── session.ts              # server only: the two cookies, getCurrentUser()
│   ├── errors.ts               # the API's error shape → NotFoundError, ForbiddenError ...
│   └── utils.ts                # cn(), formatters
└── public/                     # static files and art
```

- Pages read and Server Actions write. Both are thin: take the input, call `data/`, return the
  result. Imports go one way: `app/` and `actions/` → `data/` → the API
- Route groups say who may open a page and which shell it gets: `(auth)`, `(public)`,
  `(protected)` and `(portal)`. **A domain or a page never gets its own route group.** The one
  other use is a layout that only some sibling routes share, such as `members/[id]/(profile)/`
- A page is a plain kebab-case folder named after its URL, so `/check-in` is
  `app/(protected)/(portal)/check-in/`
- A component or helper lives in the `_components/` or `_lib/` of the page that uses it. When
  nested pages share it, it goes in their nearest common folder, such as `members/_components/`.
  When separate pages share it, it moves to `components/custom/` or `lib/` in the same change.
  A page never imports from another page's folder

## 5. Data Flow

```
Read    page.tsx (Server Component) ─┐
                                     ├─▶ data/ ─▶ API
Write   form ─▶ actions/ ────────────┘
```

| Need | Where | Rule |
|---|---|---|
| Read for a screen | Server Component → `data/` | Never from the browser |
| Write from a screen | Server Action → `data/` | Then `revalidatePath` / `updateTag` |
| Search, filter, sort, page | The URL → Server Component | The API filters and pages; the app passes the parameters on |
| Refresh by itself | `useLiveRefresh('/check-in/events')` | An event has no data: it calls `router.refresh()` and the Server Component reads again. The screen renders from its props, never from a `useState` copy |
| Call the API | `apiFetch()` only | `import 'server-only'`, a timeout, and the response parsed with zod |
| Validate input | `actions/` | The same zod schema the form uses. The API validates again and has the last word |
| Decide what a user may do | The API | The app hides what the role can't use, for clarity only. It never decides alone |
| Report a failure | `actions/` | `{ ok: true, data }` or `{ ok: false, error, fieldErrors? }`. A `422` fills `fieldErrors` from `details` |
| Cache | Nothing by default | A response for a signed-in user never goes in a shared cache |

**Schemas** are in `types/<resource>.ts`. Field names are the API's, in `snake_case`. Reading and
writing have separate schemas, and limits match the API's. Ids are UUID strings, times are ISO
8601 in UTC and formatted only for display, dates are `YYYY-MM-DD` strings, and money is a
decimal string with its currency, never added up as a floating-point number. A response that
fails its schema is an error, not a warning.

**No API of our own.** A `route.ts` is added only when an outside service must call this app,
for a file download, or to pass on a live-update stream. It verifies the caller and calls `data/` like everything else.

## 6. Sign-In and Tokens

The API issues the tokens; this app keeps them. **The browser holds them only as cookies its
code cannot read.**

| Cookie | Holds | Lifetime | Attributes |
|---|---|---|---|
| `access_token` | JWT | 15 minutes | `HttpOnly`, `Secure`, `SameSite=Lax`, `Path=/` |
| `refresh_token` | JWT | 7 days from sign-in | The same |

These cookies are the only place the refresh token is kept: the API stores nothing about it.

1. **Sign in:** the Server Action calls `POST /auth/sign-in` and sets both cookies with the
   expiry the API returned
2. **Every request:** `apiFetch()` reads the access cookie and sends `Authorization: Bearer`.
   The refresh token goes only to `/auth/refresh`, `/auth/refresh/pin` and `/auth/sign-out`
3. **Refresh:** only in `proxy.ts`, before the page renders, because a Server Component cannot
   set cookies. When the access token is missing or has under 30 seconds left, it calls
   `/auth/refresh` once, then sets the new access cookie on the request, so this render uses it,
   **and** on the response, so the browser keeps it. The refresh cookie does not change
4. **PIN needed (`401` `pin_required`):** keep the refresh cookie and redirect to `/sign-in/pin`
   with the page to return to. Its Server Action calls `/auth/refresh/pin` and sets the new access
   cookie. `pin_locked` sends the person to `/sign-in`
5. **Refresh refused (any other `401`):** delete both cookies and redirect to `/sign-in`. When the
   API is down, keep the cookies and show the error state
6. **Password change, sign out everywhere else:** the Server Action replaces both cookies with the
   pair the API returns
7. **Sign out:** the Server Action calls `/auth/sign-out`, then deletes both cookies even if
   that call failed

- `proxy.ts` reads only the token's expiry. It is not a permission check: the API validates the
  token on every call
- `getCurrentUser()` calls `/auth/me`, once per render with React's `cache`
- `Secure` is off only in local development over `http`
- A token never goes to a Client Component, a prop, a URL, `localStorage` or a log

## 7. Configuration

- Environment variables are read once in `lib/env.ts` and parsed with zod. Nothing else reads
  `process.env`
- `API_URL` is server only. Nothing about the API, and no secret, starts with `NEXT_PUBLIC_`
- Local values live in the root `.env`, listed in the root `.env.example`. `lib/env.ts` takes only
  `API_URL` from it: the file also holds `JWT_SECRET` and the database password, which never reach
  this app. A real environment variable wins over the file

## 8. Security

Built against the **OWASP Top 10:2025**. The API's rules are in
[its security file](../../api/context/05-security.md).

- **Every Server Action is a public endpoint.** It parses its input with zod and calls the API
  as the current user, even when its button is hidden
- Cookies are sent by the browser on their own, so `GET` never changes data, and a route
  handler that does checks the `Origin`
- Redirect targets taken from input are relative paths inside the app
- No `dangerouslySetInnerHTML` with content from a user or the API. A link from data is `https:`
  or a relative path
- A Client Component receives only the fields the screen shows, never a whole API response
- Users see a plain message, never a stack trace. Every segment has an `error.tsx`
- `apiFetch()` sends `X-Request-ID` (a new UUID), the client's address as `X-Forwarded-For` and
  its user agent, so the API's `audit_events` names the real client

| Header | Value |
|---|---|
| `Content-Security-Policy` | `default-src 'self'`, scripts by a nonce new for every request, `object-src 'none'`, `base-uri 'self'`, `form-action 'self'`, `frame-ancestors 'none'`. Set in `proxy.ts` |
| `Strict-Transport-Security` | `max-age=31536000; includeSubDomains`, in production |
| `X-Content-Type-Options` | `nosniff` |
| `Referrer-Policy` | `strict-origin-when-cross-origin` |
| `Permissions-Policy` | Camera, microphone and location off unless a requirement needs them |
