# Product requirements

What the product must do, precisely enough to build and check. The project, its roles,
screens, scope and domains are in [00-project-overview.md](00-project-overview.md); how each
side is built starts at [the API's architecture](../api/context/01-architecture.md) and
[the web app's architecture](../web/context/01-architecture.md). Only what the project owner
has stated is here: nothing is invented.

## Functional requirements
<!-- open: one row per requirement, grouped by domain — a stable id (FR-1, FR-2, never reused), the domain, the screen's route or "none", which role can do what, and how to tell it is done, including what the user sees when it is empty, rejected or fails -->

| Id | Domain | Screen | Requirement | Done when |
|----|--------|--------|-------------|-----------|
| FR-1 | identity | `/sign-in` | Sign in with email or contact number and password | Wrong details give one plain message |
| FR-2 | identity | `/sign-in/pin` | Anyone who set a PIN, already signed in with a password, continues with their 6 digits when their access runs out | Locks after 5 wrong tries; signing in with the password unlocks it |
| FR-3 | identity | `/account` | Anyone edits own profile, password, PIN; sees devices | "Sign out everywhere else" ends other sessions |
| FR-4 | identity | `/staff-accounts` | Admin creates, edits, turns off Staff, Coach and Admin accounts | Person is texted a set-password link |
| FR-5 | identity | `/members/new` | Staff, Admin register a member in 3 steps: details, package, payment | Account number shown; membership active |
| FR-6 | identity | `/members` | Staff, Admin search by name, contact or account number; filter by status | No result offers Clear filters |
| FR-7 | identity | `/members/[id]` | Staff, Admin view and edit a profile, its visits and payments | Change saved with the editor's name |
| FR-8 | billing | `/packages` | Admin adds, edits, hides packages: name, length, price | Password asked; old purchases unchanged |
| FR-9 | billing | `/members/[id]/renew` | Staff, Admin renew a membership | New end date shown |
| FR-10 | billing | `/dashboard`, `/members` | Staff, Admin see everyone expiring or expired | Each row offers Renew |
| FR-11 | billing | `/payments` | Staff, Admin record cash or GCash payments and see today's | Toast; change due shown for cash |
| FR-12 | billing | `/payments` | Admin cancels a payment with password and reason | Row stays, struck through, with who and why |
| FR-13 | — | none | Dropped by the owner: no shifts and no cash count. Each payment keeps who received it | — |
| FR-14 | attendance | `/attend`, `/qr` | Members, guests check in and out by QR form | Checked in, or "Show this screen at the desk"; email required, 11-digit number optional |
| FR-15 | attendance | `/scan` | Members check in and out in the app | Ended membership: sent to the desk |
| FR-16 | attendance | `/check-in` | Staff, Admin settle the Waiting list, see Done today, check in by name or as walk-in, undo | Staff name saved on each; a walk-in's email required, number optional |
| FR-17 | attendance | `/visits` | Members see visits, length, method, month and year totals, longest weekly streak | Open visit shows "No check-out" |
| FR-18 | attendance | `/dashboard`, `/visits`, `/sign-in` | Peak hours per weekday and how busy it is now | Words, never a head count, to members and public |
| FR-19 | coaching | `/schedule` | Coach sets weekly times and session length | Clashes with bookings are skipped |
| FR-20 | coaching | `/coaching` | Members reserve and cancel; Staff, Admin may for them | Taken times crossed out |
| FR-21 | coaching | `/schedule`, `/clients` | Coach adds or cancels sessions, marks done or missed, sees clients | Sessions left updates |
| FR-22 | notifications | `/settings/reminders` | Admin sets reminder days, channels, time, text; sends a test | Sent and failed counts shown |
| FR-23 | notifications | `/dashboard` | Everyone gets a bell for their role; members a renewal notice until renewed or closed | Empty: "Nothing new" |
| FR-24 | notifications | `/members/[id]` | Staff, Admin send a reminder now | Failure names the cause |
| FR-25 | messenger | `/settings/messenger` | Admin connects, sets, tests, turns off, disconnects the Page | Disconnecting asks the password |
| FR-26 | messenger | none | Assistant answers hours, prices, how busy, coaching times, how to sign up; else hands to staff | Always says it is automatic |
| FR-27 | calculators | `/calculators` | BMI with category; TDEE with BMR; metric or imperial | Says "estimates, not medical advice" |
| FR-28 | identity | `/calculators` | Save, delete own height and weight; also saved in `/onboarding` | Only when ticked |
| FR-29 | reports | `/reports` | Admin sees sales, sales per staff member, and attendance by day or month; CSV | Cancelled payments not counted |
| FR-30 | reports | `/staff-accounts` | Admin reads who did what and when | Cannot be edited |
| FR-31 | identity | `/onboarding` | Anyone signed in with no PIN sets one, saves height and weight, chooses a theme, in that order | The PIN can't be skipped: no other signed-in page opens without one. Setting the first PIN asks no password; changing it does. The other steps can be skipped |

## Business rules
<!-- open: limits, approvals, states and who moves them. The API enforces every one; the web app shows them -->
- **Membership:** active, expiring (last 7 days) or expired. Set by the system from the dates.
  End date = start + length − 1 day. A renewal starts today if expired, else the day after the end
- **Visit:** waiting → checked in → (guest: waiting to leave) → checked out, or closed at closing
  time. One open visit per email. A repeat check-in within 2 hours warns Staff
- A guest is checked in only after the day pass is paid. An expired member renews or pays a day pass
- The email says who is checking in. A name that doesn't match its email, or a contact number saved for
  someone else, waits for Staff. The page never says whether an email or number is a member's
- **Payments** are never deleted. Cancelling reverses the membership it paid for
- Price changes apply to new purchases. A sold package is hidden, not deleted
- Changing prices, cancelling payments and disconnecting Facebook ask for the Admin's password
- **Coaching:** sold as a pack of sessions with one coach; an Admin can change the coach. Cancelling 12 hours or more ahead returns the session;
  later, or missed, it counts as used. A coach's cancellation returns it and texts the member.
  An expired member renews before the session
- **Reminders:** 7 and 3 days before, on the day, 3 days after, as ticked; none before 8 AM or after
  8 PM; STOP ends them. Phone alerts say only "You have a new reminder"
- **Assistant** never shares membership, visits, payments, contact or health details, or who is at
  the gym. Hands over on request, doubt, complaint, refund or injury
- Weekly streak: weeks in a row with 3 or more visits. Peak hours: average of the last 4 weeks

## Non-functional requirements
<!-- open: users, peak requests, records per year, devices, browsers, languages, response time, availability, how long data is kept — with numbers where known -->
- `/attend` opens and checks someone in within 2 seconds on mobile data
- Runs in a browser on phone, tablet and computer; nothing to install. English
- New staff learn it in about 30 minutes. All data is backed up every day

Guest, visit and payment records are kept for good.

Users, peak load and uptime:
_To be defined._

## Data
<!-- open: one row per entity — what it is and its key fields with their limits, what it relates to and whether it can exist alone, what must be unique and within what, who may see a given row, who may change it, and whether it is personal or regulated -->
Philippine peso. Contact numbers have 11 digits. Personal data: members, guests, visits. Health
data: body measurements.

| Entity | What it is, key fields | Relates to | Unique | Visible to | Changed by |
|--------|------------------------|------------|--------|------------|------------|
| Member | A user with the member role. Name, contact number, email, birth date, emergency contact name and number, consent | — | Account number `GYM-00000`; email; contact number | Self, Staff, Admin; a coach sees own clients' name, membership and sessions left | Staff, Admin; self for profile |
| Guest | Name, email, optional contact number, consent | Visits; the member they became | Email; contact number when given | Staff, Admin | Staff, form |
| Package | Name, kind (day pass, membership, coaching), length in days or sessions, price, on sale | — | Name | Signed in; on-sale ones public | Admin |
| Membership | Package, start, end | Member, payment | One at a time per member | Self, Staff, Admin | Staff, Admin |
| Coaching pack | Package, coach, sessions bought | Member, coach, payment | — | Self, its coach, Staff, Admin | Staff, Admin; coach changed by Admin |
| Payment | Item, amount, cash or GCash, received by; cancelled by, reason | Member or guest, package | — | Staff, Admin; own | Never edited |
| Visit | In, out, method (app, QR form, staff), state, handled by | Member or guest | One open per email | Self, Staff, Admin | System, Staff |
| Opening hours | Weekday or holiday, open, close | — | Day | Public | Admin |
| Availability | Coach, weekday, from, to, length, weekly | Coach | — | Signed in | Own coach |
| Coaching session | Coach, member, time, type, length, state | Coaching pack | One per coach and time | Coach, member, Staff, Admin | Same |
| Notification | Title, text, read; channel, delivery | User | — | Own | System |
| Messenger connection | Page, answers, handover rules, first message, on or off | — | One | Admin | Admin |
| Conversation | First name, topic, handled by; no full text | Connection | — | Staff, Admin | System |
| Body measurement | Latest height, weight | User | One per user | Own only | Own; hard delete |

## Sign-in and accounts
<!-- open: how an account is created (an administrator, an invitation, self-registration), who gives a role, how a forgotten password is reset, and an outside identity provider or "None" -->
- Staff create a member's account by registering them. An Admin creates Staff, Coach and Admin accounts and gives roles
- A new account gets a texted link to set a password: works once, ends after 24 hours
- A forgotten PIN is reset by an Admin. A forgotten password starts from `/forgot-password`
- Accounts are turned off, never deleted
- Outside identity provider: None

## Integrations and background work
<!-- open: outside systems, what for and what happens when each is down; services that call us (webhooks); scheduled jobs, email, imports, reports; file uploads; live updates; analytics — or "None" for each -->
- **Facebook Messenger:** calls us by webhook, and we reply. Replies are allowed for 24 hours after the
  person's last message; after that only staff, up to 7 days. Staff reply in the Page inbox
- **Text and email:** links, reminders, session changes. A failure is shown to the Admin
- **Phone alerts:** browser push, if the person allows it
- **Scheduled:** close open visits; send reminders; "session in 1 hour"; daily backup
- **Uploads:** None. **Reports:** CSV. **Live updates:** waiting phone, Waiting list
- **Analytics:** None

Text and email providers:
_To be defined._

## Constraints and decisions
<!-- open: where each side runs and how many instances, their URLs per environment, and anything already fixed by the owner or their organisation -->
- One gym, one branch
- The Facebook Page token is in a secret store and never shown
- `web/` already exists: Next.js 16.5, React 19, Tailwind CSS 4

Hosting, instances and URLs per environment:
_To be defined._

## Look and feel
<!-- open: where the look comes from (docs/ui-ux/, the owner, or the standard admin layout); themes and the default; the brand color and every extra meaning that needs its own color; the fonts; corners, shadows, page width; the art, or none -->
From `docs/ui-ux/`: light and dark; white, near-black and one yellow accent `#FACC15`; separate
colors for active, expiring and expired; Geist; soft 8 and 10 px corners; flat grey panels, shadow
only on what opens over the page; no art except the five-bar mark. Installable, not offline.
