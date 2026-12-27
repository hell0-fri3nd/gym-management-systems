# API endpoints with code

Every endpoint `api/` serves: **87**, taken from the running app's OpenAPI schema on 2026-12-27.
Paths are under `/api/v1`. The design, and the authority when the two differ, is
[api/context/03-api-design.md](../../api/context/03-api-design.md). In development, request and
response fields are at [localhost:4816/docs](http://localhost:4816/docs).

- **Who:** "Signed in" is every role, "own" is only that person's own data
- **Used by `web/`:** whether a screen calls it today, read from the code. `/calculators` does its own
  math in the browser, so it needs no API call

## Check of 2026-12-27

| Check | Result |
|-------|--------|
| Each endpoint called with valid data, by a role that may | 85 of 85 answered as expected |
| Each endpoint that needs a sign-in, called without a token | All refused with `401` |
| Each endpoint called as Admin, Staff, Coach and Member | Only the roles under "Who" got past the role check; no `5xx` |
| Each endpoint in the design | Has code |

The calls ran inside the app against the development database, in a transaction that was rolled
back. Text, email and push were replaced by a stand-in, and the settings listed below had test values.
This was one pass of the main path, not a test suite: `api/` has no tests yet.

## What does not work yet

| What | Why |
|------|-----|
| Texts, emails and phone alerts: set-password links, reminders, `POST /reminder-settings/test` | No provider is chosen. The endpoint answers, and nothing is sent |
| `POST /auth/password-links`, `POST /auth/password` | `PASSWORD_LINK_SECRET` and `WEB_URL` are empty in `.env` |
| `/messenger/webhook` | `FACEBOOK_APP_SECRET` and `FACEBOOK_VERIFY_TOKEN` are empty in `.env`, and there is no client that sends the reply to Facebook |
| Closing open visits at closing time, renewal reminders, coaching reminders | The code is there, but no job runner calls it |

## System

| Method | Path | Does | Who | Used by `web/` |
|--------|------|------|-----|----------------|
| `GET` | `/health` | Check that the API is running | Public | No |

## Sign-in

| Method | Path | Does | Who | Used by `web/` |
|--------|------|------|-----|----------------|
| `POST` | `/auth/sign-in` | Sign in with an email or contact number, and a password | Public | Yes |
| `POST` | `/auth/refresh` | Renew the access token; an account with a PIN gets pin_required | Public | Yes |
| `POST` | `/auth/refresh/pin` | Renew the access token with a PIN | Public | Yes |
| `POST` | `/auth/sign-out` | Record a sign-out | Public | Yes |
| `GET` | `/auth/me` | Read who is signed in | Signed in | Yes |
| `POST` | `/auth/password-links` | Ask for a set-password link; the same answer whether or not the account exists | Public | Yes |
| `POST` | `/auth/password` | Set a password with a link | Public | Yes |

## Accounts and own profile

| Method | Path | Does | Who | Used by `web/` |
|--------|------|------|-----|----------------|
| `GET` | `/users/me` | Read your profile | Signed in | Yes |
| `PATCH` | `/users/me` | Edit your profile | Signed in | Yes |
| `PATCH` | `/users/me/password` | Change your password, and sign out everywhere else | Signed in | Yes |
| `PATCH` | `/users/me/pin` | Set or change your PIN | Signed in | Yes |
| `GET` | `/users/me/sessions` | List where you signed in | Signed in | Yes |
| `DELETE` | `/users/me/sessions` | Sign out everywhere else | Signed in | Yes |
| `GET` | `/users` | List accounts | Admin | Yes |
| `POST` | `/users` | Create a Staff, Coach or Admin account and text its set-password link | Admin | Yes |
| `GET` | `/users/{user_id}` | Read an account | Admin | No |
| `PATCH` | `/users/{user_id}` | Edit an account, its roles, or turn it off | Admin | Yes |
| `POST` | `/users/{user_id}/reset-pin` | Remove a forgotten PIN | Admin | Yes |
| `GET` | `/users/me/body-measurement` | Read your saved height and weight | Signed in | Yes |
| `PUT` | `/users/me/body-measurement` | Save your height and weight | Signed in | Yes |
| `DELETE` | `/users/me/body-measurement` | Delete your saved height and weight | Signed in | Yes |

## Members

| Method | Path | Does | Who | Used by `web/` |
|--------|------|------|-----|----------------|
| `GET` | `/members` | Find members by name, contact or account number, and status | Staff, Admin | Yes |
| `POST` | `/members` | Register a member with their membership and payment | Staff, Admin | Yes |
| `GET` | `/members/{member_id}` | Read a member: Staff, Admin, or your own | Staff, Admin; Member own | Yes |
| `PATCH` | `/members/{member_id}` | Edit a member's details | Staff, Admin | Yes |

## Packages, payments and memberships

| Method | Path | Does | Who | Used by `web/` |
|--------|------|------|-----|----------------|
| `GET` | `/packages` | List packages; only Staff and Admins see hidden ones | Signed in | Yes |
| `POST` | `/packages` | Add a package, with the Admin's password | Admin | Yes |
| `GET` | `/packages/{package_id}` | Read one package | Signed in | No |
| `PATCH` | `/packages/{package_id}` | Change or hide a package, with the Admin's password | Admin | Yes |
| `GET` | `/payments` | List payments, cancelled ones included | Staff, Admin | Yes |
| `POST` | `/payments` | Record a payment: any package for a member, or a day pass for a guest | Staff, Admin | Yes |
| `POST` | `/payments/{payment_id}/cancel` | Cancel a payment and what it bought, with an Admin's password and a reason | Admin; Staff with an Admin's password | Yes |
| `GET` | `/members/{member_id}/memberships` | List a member's memberships; a member sees only their own | Staff, Admin; Member own | Yes |
| `POST` | `/members/{member_id}/memberships` | Renew a membership, with its payment | Staff, Admin | Yes |
| `GET` | `/memberships` | List members who are expiring or expired and have not renewed | Staff, Admin | No |
| `GET` | `/members/{member_id}/coaching-packs` | List a member's coaching packs and sessions left; a member sees only their own | Staff, Admin; Member own | Yes |
| `POST` | `/members/{member_id}/coaching-packs` | Sell a coaching pack with its coach and payment | Staff, Admin | Yes |
| `PATCH` | `/coaching-packs/{pack_id}` | Change the coach of a coaching pack | Admin | Yes |

## Attendance

| Method | Path | Does | Who | Used by `web/` |
|--------|------|------|-----|----------------|
| `GET` | `/visits` | List who waits, today's or past visits | Staff, Admin; Member own | Yes |
| `POST` | `/visits` | Check in a member by name, or a walk-in guest | Staff, Admin | Yes |
| `GET` | `/visits/current` | Read your own open visit | Member | Yes |
| `POST` | `/visits/current` | Ask Staff to check you in | Member | Yes |
| `POST` | `/visits/current/cancel` | Cancel your own check-in request | Member | Yes |
| `POST` | `/visits/current/check-out` | Check yourself out | Member | Yes |
| `GET` | `/visits/current/events` | Watch for changes to your own open visit (SSE) | Member | Yes |
| `GET` | `/visits/events` | Watch for visits that change (SSE) | Staff, Admin | Yes |
| `GET` | `/visits/summary` | Read your own totals and longest streak | Member | Yes |
| `POST` | `/visits/{visit_id}/check-in` | Check in someone who waits | Staff, Admin | Yes |
| `POST` | `/visits/{visit_id}/check-out` | Check someone out | Staff, Admin | Yes |
| `POST` | `/visits/{visit_id}/undo` | Undo an open visit | Staff, Admin | Yes |
| `POST` | `/public/visits` | Send the attendance form | Public | Yes |
| `GET` | `/public/visits/current` | Read this phone's visit | Public, with the visit code | Yes |
| `GET` | `/public/visits/current/events` | Watch this phone's visit for changes (SSE) | Public, with the visit code | Yes |
| `POST` | `/public/visits/current/check-out` | Check out, or ask to leave as a guest | Public, with the visit code | Yes |
| `GET` | `/gym-qr` | Read the code the gym's QR shows now | Public | Yes |
| `GET` | `/gym-qr/validity` | Check whether a scanned code still counts | Public | Yes |
| `GET` | `/public/gym-status` | Read whether the gym is open, how busy it is, the last 24 hours and its peak hours | Public | Yes |
| `GET` | `/opening-hours` | Read the weekly hours and holidays | Signed in | No |
| `PUT` | `/opening-hours` | Replace the weekly hours and holidays | Admin | No |

## Coaching

| Method | Path | Does | Who | Used by `web/` |
|--------|------|------|-----|----------------|
| `GET` | `/coaches` | List active coaches | Signed in | Yes |
| `GET` | `/coaches/me/availability` | Read your own available times | Coach | Yes |
| `PUT` | `/coaches/me/availability` | Replace your own available times | Coach | Yes |
| `GET` | `/coaches/me/clients` | List your own clients | Coach | Yes |
| `GET` | `/coaches/{coach_id}/slots` | List a coach's times, with the taken ones marked | Signed in | Yes |
| `GET` | `/coaching-sessions` | List coaching sessions | Staff, Admin; others own | Yes |
| `POST` | `/coaching-sessions` | Reserve a coaching session | Staff, Admin; others own | Yes |
| `POST` | `/coaching-sessions/{session_id}/cancel` | Cancel a coaching session | Staff, Admin; others own | Yes |
| `POST` | `/coaching-sessions/{session_id}/complete` | Mark a coaching session as done | Coach, own sessions | Yes |
| `POST` | `/coaching-sessions/{session_id}/miss` | Mark a coaching session as missed | Coach, own sessions | Yes |

## Notifications and reminders

| Method | Path | Does | Who | Used by `web/` |
|--------|------|------|-----|----------------|
| `GET` | `/notifications` | List your own notifications | Signed in | Yes |
| `POST` | `/notifications/read` | Mark all of yours as read | Signed in | Yes |
| `POST` | `/notifications/{notification_id}/dismiss` | Close one of your notifications | Signed in | Yes |
| `POST` | `/push-subscriptions` | Allow alerts on this phone | Signed in | No |
| `DELETE` | `/push-subscriptions` | Stop alerts on this phone | Signed in | No |
| `GET` | `/reminder-settings` | Read the renewal reminder settings | Admin | Yes |
| `PUT` | `/reminder-settings` | Save the renewal reminder settings | Admin | Yes |
| `POST` | `/reminder-settings/test` | Text a sample reminder to your own number | Admin | Yes |
| `POST` | `/members/{member_id}/remind` | Send a member a renewal reminder now | Staff, Admin | Yes |

## Messenger

| Method | Path | Does | Who | Used by `web/` |
|--------|------|------|-----|----------------|
| `GET` | `/messenger/connection` | Read the Page and the assistant's settings | Admin | Yes |
| `POST` | `/messenger/connection` | Connect the gym's Facebook Page | Admin | Yes |
| `DELETE` | `/messenger/connection` | Disconnect the Page, with your password | Admin | Yes |
| `PATCH` | `/messenger/connection` | Change the assistant's settings, or turn it on or off | Admin | Yes |
| `POST` | `/messenger/connection/test` | See what the assistant would answer | Admin | Yes |
| `GET` | `/messenger/conversations` | List Messenger conversations, handled and waiting | Staff, Admin | Yes |
| `GET` | `/messenger/webhook` | Answer Facebook's check when the webhook is set up | Facebook, by verify token | No |
| `POST` | `/messenger/webhook` | Receive Messenger events from Facebook | Facebook, by signature | No |

## Calculators

| Method | Path | Does | Who | Used by `web/` |
|--------|------|------|-----|----------------|
| `POST` | `/calculations/bmi` | Calculate BMI and its category | Signed in | No |
| `POST` | `/calculations/tdee` | Calculate BMR and TDEE | Signed in | No |

## Reports and activity log

| Method | Path | Does | Who | Used by `web/` |
|--------|------|------|-----|----------------|
| `GET` | `/audit-events` | Read the activity log | Admin | Yes |
| `GET` | `/reports/dashboard` | Read the dashboard of a role | Signed in; the dashboard of a role you have | Yes |
| `GET` | `/reports/sales` | Read or download the sales of a day or a month | Admin | Yes |
| `GET` | `/reports/attendance` | Read or download the attendance of a day or a month | Admin | Yes |
