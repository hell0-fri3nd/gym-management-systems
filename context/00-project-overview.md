# Project overview

What this product is, who uses it, and what they do with it. It covers both `api/` and
`web/`, and describes only what the project owner has stated: nothing here is invented, and
nothing outside it is built.

## Project
<!-- open: project name, and in one or two sentences what problem it solves and for whom -->
**Gym Management System.** A web system for one gym to manage its members, memberships, payments
and attendance in one place. People check in and out by scanning the gym's QR code with their
phone, and an assistant answers common questions on the gym's Facebook Page. Today nobody can see
whose membership is due, so nobody gets reminded.

Sources: `docs/gym-management-system-prd.pdf` (0.5 draft) and the screens in `docs/ui-ux/`.

## Users and roles
<!-- open: one row per role — who they are in real life, and what they may see or do that others may not -->
One person can have more than one role, such as a coach who is also a member.

| Role | Who | May |
|------|-----|-----|
| Admin | Owner or manager | Everything Staff may, plus packages and prices, staff and coach accounts, cancelling payments, all reports, the activity log, reminder and Messenger settings |
| Staff | Front desk | Register and find members, sell and renew, record payments, settle and check people in and out, reserve and cancel coaching, see own sales for the day |
| Coach | Trainer | Own availability, sessions and clients; mark sessions done or missed |
| Member | Registered customer | Own membership, attendance and sessions; check in from the app; reserve coaching |
| Guest | Walk-in, no account | Only the public attendance page |

## Main flow
<!-- open: the most important flow, as numbered steps — who acts, on which screen, what the system does, and what happens when a step is rejected, cancelled or late -->
1. **Register:** Staff enter the member's details, choose a package and start date, and record the
   payment. The membership becomes active and the member is texted a link to set a password
2. **Check in:** the person scans the front desk QR and sends email, name, consent and, if they want, contact number, or
   scans it inside the member app
3. **Active member, name matches:** checked in at once. **Anyone else:** told to show their screen
   at the desk, and placed in the Waiting list
4. **Settle:** Staff record a day pass or renewal, which checks the person in, or check a name
   that doesn't match. The waiting phone updates by itself
5. **Check out:** scan again on the same phone. A guest waits until Staff confirm nothing is unpaid.
   Visits still open at closing time close by themselves as "not checked out"
6. **Remind and renew:** the system reminds the member before the end date; Staff renew at the desk

## Screens
<!-- open: one row per screen — its route, who reaches it, and the single primary action on it -->
Routes are proposed; the designs name screens, not URLs. *No design* means no file in `docs/ui-ux/`.

| Route | Who | Primary action |
|-------|-----|----------------|
| `/sign-in` | Everyone | Sign in |
| `/sign-in/pin` | Anyone with a PIN, already signed in on this device | Enter PIN to continue |
| `/onboarding` (*no design*) | All signed in with no PIN set | Set PIN |
| `/forgot-password`, `/set-password` (*no design*) | Account holders with a link | Save password |
| `/qr` | Public, front desk screen | Show the gym's QR |
| `/attend` | Public, phone | Check in / Check out |
| `/dashboard` | All roles, one version each | Staff: Check in member. Coach: Add session. Member: Check in. Admin: Download report |
| `/check-in` | Staff, Admin | Settle the next waiting person |
| `/members`, `/members/[id]` | Staff, Admin | Register member / Renew |
| `/members/new`, `/members/[id]/renew` | Staff, Admin | Record payment |
| `/payments` | Staff, Admin | Record payment |
| `/attendance` (*no design*) | Staff, Admin | Review visits |
| `/packages` | Admin | Add package |
| `/reports` | Admin | Download CSV |
| `/staff-accounts` | Admin | Add account; tab: activity log |
| `/settings/reminders`, `/settings/messenger` | Admin | Save changes / Turn on the bot |
| `/schedule` | Coach | Set available times |
| `/clients` (*no design*) | Coach | Open a client |
| `/scan` | Member | Scan the gym QR |
| `/visits` | Member | See visits and peak hours |
| `/coaching` | Member | Reserve a session |
| `/calculators` | All signed in | Calculate |
| `/account` | All signed in | Save profile |

## In scope
<!-- open: what the first release delivers, as short bullets -->
- Members, packages, memberships and renewals
- Cash and GCash payments recorded at the desk, daily totals per staff member, sales reports
- QR, app and by-name attendance, with peak hours and how busy the gym is now
- Renewal reminders in the app, by text and by email
- Messenger assistant for common questions, with handover to staff
- Member app in the browser; coaching availability and reservations
- Accounts, roles and an activity log
- Onboarding: PIN (required), height and weight, theme. The last two can be skipped
- BMI and TDEE calculators

## Out of scope
<!-- open: what this product will not do, so nobody builds it by accident -->
- Online payments, including paying for a day pass on the attendance page
- Stock tracking for items sold
- Shifts and counting the cash in the drawer
- More than one branch
- Body measurements or progress over time; only the latest height and weight
- Booking or paying through Messenger, or messages the gym starts, such as promotions
- Macro and meal planning

## Domains
<!-- open: one row per domain — its name in api/ (snake_case), its pages in web/ (URLs, or "none"), and what it is responsible for. identity and /sign-in are always there -->

| Domain in `api/` | Pages in `web/` | Responsible for |
|------------------|-----------------------|-----------------|
| `identity` | `/sign-in`, `/onboarding`, `/account`, `/staff-accounts`, `/members` | Accounts, roles, passwords, PINs, own profile, member profiles, account numbers, saved height and weight |
| `billing` | `/packages`, `/payments`, `/members/[id]/renew` | Packages, payments, cancellations, memberships, status, renewal list, coaching packs |
| `attendance` | `/check-in`, `/scan`, `/visits`, `/attend`, `/qr` | Visits, waiting list, guests, QR and public pages, opening hours, peak hours |
| `coaching` | `/coaching`, `/schedule` | Availability, sessions, clients |
| `notifications` | `/settings/reminders` | Bell, phone alerts, renewal reminders and their settings |
| `messenger` | `/settings/messenger` | Facebook Page connection and assistant |
| `calculators` | `/calculators` | BMI, TDEE; saves nothing itself |
| `reports` | `/dashboard`, `/reports` | Dashboards, sales and attendance reports, activity log |

## Where to read next

- [01-product-requirements.md](01-product-requirements.md) — functional and non-functional
  requirements, business rules, data, sign-in, integrations, look and feel
- [../api/context/](../api/context/) — architecture, coding rules, API design, schema, security
- [../web/context/](../web/context/) — architecture, coding rules, design system
