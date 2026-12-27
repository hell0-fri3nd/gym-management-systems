# Database design

> Status: **Draft** · 2026-12-27 · Diagram: [database-design.dbml](database-design.dbml)
> Rules: [api/context/04-schema.md](../../api/context/04-schema.md)

## Domains

| Domain (schema) | Responsible for | Tables |
|-----------------|-----------------|--------|
| `identity` | Accounts, roles, passwords, PINs, saved height and weight, coach specialty, member profiles, account numbers | `users`, `roles`, `roles_users`, `body_measurements` |
| `billing` | Packages, payments, cancellations, memberships, coaching sessions bought | `packages`, `payments`, `memberships`, `coaching_packs` |
| `attendance` | Guests, opening hours. Check-ins and the Waiting list are read from `audit_events` | `guests`, `opening_hours` |
| `coaching` | Availability, sessions | `coach_availabilities`, `coaching_sessions` |
| `notifications` | Bell, texts, emails, phone alerts, reminder settings | `reminder_settings`, `notifications`, `push_subscriptions` |
| `messenger` | Facebook Page connection, conversations | `messenger_connections`, `messenger_conversations` |
| `calculators` | BMI and TDEE | None: the saved height and weight are in `identity` |
| `reports` | Dashboards and reports | None: it reads the other domains through their services |
| `public` | The activity log. PostgreSQL's own schema, not a domain | `audit_events` |

## Overview diagram

The standard ERD, one row for each domain. `NN` means required; `1` and `*` mean one and many:

![ERD, one row for each domain](database-erd.png)

The same with the indexes, as one editable ERD for each domain. An empty box is a table of another
domain. Rows that start with `UNIQUE`, `INDEX` or `NO_OVERLAP` are the indexes.

### ERD: identity

```mermaid
erDiagram
    direction LR
    identity_roles["identity.roles"] {
        uuid id PK
        varchar(32) name
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        UNIQUE uq_roles_name "name"
    }
    identity_roles_users["identity.roles_users"] {
        uuid id PK
        uuid role_id FK
        uuid user_id FK
        UNIQUE uq_roles_users_role_id_user_id "role_id, user_id"
        INDEX ix_roles_users_user_id "user_id"
    }
    identity_users["identity.users"] {
        uuid id PK
        varchar(320) email "optional"
        varchar(200) name
        varchar(11) contact_number
        text password_hash "optional"
        timestamptz password_changed_at "optional"
        text pin_hash "optional"
        varchar(100) specialty "optional"
        varchar(16) account_number "optional"
        date birth_date "optional"
        varchar(200) emergency_contact_name "optional"
        varchar(11) emergency_contact_number "optional"
        timestamptz consented_at "optional"
        timestamptz reminders_stopped_at "optional"
        boolean is_active
        timestamptz last_seen_at "optional"
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        timestamptz deleted_at "optional"
        uuid deleted_by "optional"
        UNIQUE uq_users_email "email, where deleted_at is null"
        UNIQUE uq_users_contact_number "contact_number, where deleted_at is null"
        UNIQUE uq_users_account_number "account_number"
        INDEX ix_users_name "name, GIN, gin_trgm_ops"
    }
    identity_body_measurements["identity.body_measurements"] {
        uuid id PK
        uuid user_id FK
        numeric height_cm "(5,2)"
        numeric weight_kg "(5,2)"
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        UNIQUE uq_body_measurements_user_id "user_id"
    }
    identity_users ||--o{ identity_roles_users : has
    identity_roles ||--o{ identity_roles_users : "given in"
    identity_users ||--o| identity_body_measurements : saves
```

### ERD: billing

```mermaid
erDiagram
    direction LR
    billing_memberships["billing.memberships"] {
        uuid id PK
        uuid member_user_id "id from identity.users"
        uuid package_id FK
        uuid payment_id FK
        date starts_on
        date ends_on
        timestamptz cancelled_at "optional"
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        UNIQUE uq_memberships_payment_id "payment_id"
        INDEX ix_memberships_member_user_id_ends_on "member_user_id, ends_on"
        INDEX ix_memberships_ends_on "ends_on, where cancelled_at is null"
        INDEX ix_memberships_package_id "package_id"
        NO_OVERLAP ex_memberships_member_user_id_starts_on_ends_on "member_user_id with =, daterange(starts_on, ends_on, '[]') with &&, where cancelled_at is null deferrable initially deferred"
    }
    billing_packages["billing.packages"] {
        uuid id PK
        varchar(100) name
        text kind
        integer length
        numeric price "(19,4)"
        char(3) currency
        boolean is_on_sale
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        UNIQUE uq_packages_name "name"
    }
    billing_payments["billing.payments"] {
        uuid id PK
        uuid member_user_id "optional, id from identity.users"
        uuid guest_id "optional, id from attendance.guests"
        uuid package_id FK
        varchar(150) item_name
        numeric amount "(19,4)"
        char(3) currency
        text method
        uuid received_by_user_id "id from identity.users"
        timestamptz cancelled_at "optional"
        uuid cancelled_by_user_id "optional, id from identity.users"
        text cancel_reason "optional"
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        INDEX ix_payments_created_at "created_at"
        INDEX ix_payments_member_user_id_created_at "member_user_id, created_at"
        INDEX ix_payments_guest_id_created_at "guest_id, created_at"
        INDEX ix_payments_package_id_created_at "package_id, created_at"
        INDEX ix_payments_received_by_user_id_created_at "received_by_user_id, created_at"
    }
    billing_coaching_packs["billing.coaching_packs"] {
        uuid id PK
        uuid member_user_id "id from identity.users"
        uuid package_id FK
        uuid payment_id FK
        uuid coach_user_id "id from identity.users"
        integer session_count
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        UNIQUE uq_coaching_packs_payment_id "payment_id"
        INDEX ix_coaching_packs_member_user_id "member_user_id"
        INDEX ix_coaching_packs_coach_user_id "coach_user_id"
        INDEX ix_coaching_packs_package_id "package_id"
    }
    attendance_guests["attendance.guests"]
    identity_users["identity.users"]
    identity_users ||..o{ billing_memberships : holds
    billing_packages ||--o{ billing_memberships : "sold as"
    billing_payments ||--o| billing_memberships : "pays for"
    identity_users ||..o{ billing_coaching_packs : holds
    billing_packages ||--o{ billing_coaching_packs : "sold as"
    billing_payments ||--o| billing_coaching_packs : "pays for"
    identity_users ||..o{ billing_coaching_packs : coaches
    identity_users |o..o{ billing_payments : pays
    attendance_guests |o..o{ billing_payments : pays
    billing_packages ||--o{ billing_payments : "is bought in"
    identity_users ||..o{ billing_payments : receives
    identity_users |o..o{ billing_payments : cancels
```

### ERD: attendance

```mermaid
erDiagram
    direction LR
    attendance_guests["attendance.guests"] {
        uuid id PK
        varchar(200) name
        varchar(11) contact_number
        varchar(320) email "optional"
        timestamptz consented_at
        uuid member_user_id "optional, id from identity.users"
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        UNIQUE uq_guests_contact_number "contact_number"
        INDEX ix_guests_member_user_id "member_user_id"
    }
    attendance_opening_hours["attendance.opening_hours"] {
        uuid id PK
        smallint weekday "optional"
        date holiday_date "optional"
        time opening_time "optional"
        time closing_time "optional"
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        UNIQUE uq_opening_hours_weekday "weekday"
        UNIQUE uq_opening_hours_holiday_date "holiday_date"
    }
    identity_users["identity.users"]
    identity_users |o..o{ attendance_guests : "was once"
```

### ERD: coaching

```mermaid
erDiagram
    direction LR
    coaching_coach_availabilities["coaching.coach_availabilities"] {
        uuid id PK
        uuid coach_user_id "id from identity.users"
        smallint weekday "optional"
        date available_date "optional"
        time start_time
        time end_time
        integer session_minutes
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        INDEX ix_coach_availabilities_coach_user_id_weekday "coach_user_id, weekday"
        INDEX ix_coach_availabilities_coach_user_id_available_date "coach_user_id, available_date"
    }
    coaching_coaching_sessions["coaching.coaching_sessions"] {
        uuid id PK
        uuid coaching_pack_id "id from billing.coaching_packs"
        uuid coach_user_id "id from identity.users"
        timestamptz starts_at
        timestamptz ends_at
        varchar(50) type
        text status
        timestamptz cancelled_at "optional"
        boolean is_returned "optional"
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        INDEX ix_coaching_sessions_coach_user_id_starts_at "coach_user_id, starts_at"
        INDEX ix_coaching_sessions_coaching_pack_id_starts_at "coaching_pack_id, starts_at"
        INDEX ix_coaching_sessions_starts_at "starts_at, where status = 'scheduled'"
        NO_OVERLAP ex_coaching_sessions_coach_user_id_starts_at_ends_at "coach_user_id with =, tstzrange(starts_at, ends_at) with &&, where status <> 'cancelled'"
    }
    billing_coaching_packs["billing.coaching_packs"]
    identity_users["identity.users"]
    identity_users ||..o{ coaching_coach_availabilities : "is open at"
    identity_users ||..o{ coaching_coaching_sessions : coaches
    billing_coaching_packs ||..o{ coaching_coaching_sessions : "is used by"
```

### ERD: notifications

```mermaid
erDiagram
    direction LR
    notifications_reminder_settings["notifications.reminder_settings"] {
        uuid id PK
        boolean is_enabled
        boolean is_7_days_before_enabled
        boolean is_3_days_before_enabled
        boolean is_end_day_enabled
        boolean is_3_days_after_enabled
        boolean is_app_enabled
        boolean is_text_enabled
        boolean is_email_enabled
        time send_time
        text message
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        UNIQUE uq_reminder_settings_singleton "one live row only"
    }
    notifications_notifications["notifications.notifications"] {
        uuid id PK
        uuid user_id "id from identity.users"
        varchar(48) kind
        text channel
        varchar(200) title
        text body
        text status
        text failure_reason "optional"
        timestamptz sent_at "optional"
        timestamptz read_at "optional"
        timestamptz dismissed_at "optional"
        uuid membership_id "optional, id from billing.memberships"
        smallint reminder_offset_days "optional"
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        UNIQUE uq_notifications_membership_id_reminder_offset_days_channel "membership_id, reminder_offset_days, channel"
        INDEX ix_notifications_user_id_created_at "user_id, created_at"
        INDEX ix_notifications_kind_created_at "kind, created_at"
        INDEX ix_notifications_created_at "created_at, where status = 'pending'"
    }
    notifications_push_subscriptions["notifications.push_subscriptions"] {
        uuid id PK
        uuid user_id "id from identity.users"
        text endpoint
        jsonb keys
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        UNIQUE uq_push_subscriptions_endpoint "endpoint"
        INDEX ix_push_subscriptions_user_id "user_id"
    }
    billing_memberships["billing.memberships"]
    identity_users["identity.users"]
    identity_users ||..o{ notifications_notifications : gets
    billing_memberships |o..o{ notifications_notifications : "reminds about"
    identity_users ||..o{ notifications_push_subscriptions : allows
```

### ERD: messenger

```mermaid
erDiagram
    direction LR
    messenger_messenger_connections["messenger.messenger_connections"] {
        uuid id PK
        varchar(64) page_id
        varchar(200) page_name
        text token_reference "optional"
        boolean is_enabled
        boolean can_answer_opening_hours
        boolean can_answer_prices
        boolean can_answer_how_busy
        boolean can_answer_coaching_times
        boolean can_answer_sign_up
        boolean is_handover_on_request
        boolean is_handover_on_doubt
        boolean is_handover_on_sensitive
        text answer_schedule
        text first_message
        timestamptz last_tested_at "optional"
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        UNIQUE uq_messenger_connections_singleton "one live row only"
    }
    messenger_messenger_conversations["messenger.messenger_conversations"] {
        uuid id PK
        uuid messenger_connection_id FK
        varchar(64) sender_id
        varchar(100) first_name
        varchar(100) topic "optional"
        text status
        timestamptz last_message_at
        timestamptz created_at
        uuid created_by
        timestamptz updated_at
        uuid updated_by
        INDEX ix_messenger_conversations_connection_id_last_message_at "messenger_connection_id, last_message_at"
        INDEX ix_messenger_conversations_sender_id_last_message_at "sender_id, last_message_at"
    }
    messenger_messenger_connections ||--o{ messenger_messenger_conversations : has
```

### ERD: public

```mermaid
erDiagram
    direction LR
    public_audit_events["public.audit_events"] {
        uuid id PK
        timestamptz occurred_at
        timestamptz recorded_at
        date occurred_date "optional"
        time occurred_time "optional"
        varchar(48) action
        varchar(16) outcome
        varchar(16) severity
        text reason "optional"
        varchar(16) actor_type
        uuid actor_id "optional"
        varchar(320) actor_email "optional"
        varchar(32) actor_role "optional"
        char(64) session_hash "optional"
        varchar(48) target_type "optional"
        uuid target_id "optional"
        text target_label "optional"
        jsonb changes "optional"
        inet source_ip "optional"
        varchar(64) geo_country "optional"
        varchar(128) geo_city "optional"
        text user_agent "optional"
        uuid request_id "optional"
        varchar(8) http_method "optional"
        text http_path "optional"
        integer http_status "optional"
        text page_path "optional"
        varchar(32) service
        varchar(16) source "optional"
        varchar(32) version "optional"
        varchar(16) environment "optional"
        INDEX ix_audit_events_occurred_at "occurred_at"
        INDEX ix_audit_events_occurred_date "occurred_date"
        INDEX ix_audit_events_request_id "request_id"
        INDEX ix_audit_events_action_occurred_at "action, occurred_at"
        INDEX ix_audit_events_actor_id_occurred_at "actor_id, occurred_at"
        INDEX ix_audit_events_target_type_target_id_occurred_at "target_type, target_id, occurred_at"
    }
```

A solid line is a foreign key inside one domain. A dashed line crosses domains: only an id is kept,
with no foreign key. The `.dbml` draws the solid lines only.

**Audit columns.** Every table carries these audit columns of the schema file (`id`,
`created_at`, `created_by`, `updated_at`, `updated_by`),
except `public.audit_events` and `identity.roles_users`. The
diagrams and the `.dbml` show them on every table; the column lists below do not repeat them. Only `identity.users`
also has `deleted_at` and `deleted_by`. In every other table a deleted row is really gone, and
`public.audit_events` keeps who deleted it and when.

## identity

### `identity.users`
Everyone who can sign in, and what the gym keeps about a member. FR-1 to FR-7, FR-20. The member
columns are empty for a person who is not a member.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `email` | `varchar(320)` | yes | Lowercase. The service requires it for a member; optional for Staff, Coach and Admin |
| `name` | `varchar(200)` | no | Full name |
| `contact_number` | `varchar(11)` | no | 11 digits |
| `password_hash` | `text` | yes | Argon2id. Empty until the person sets a password |
| `password_changed_at` | `timestamptz` | yes | |
| `pin_hash` | `text` | yes | Staff only. Hashed like a password |
| `specialty` | `varchar(100)` | yes | Coach only: `Strength and mobility`. Shown on the booking screen |
| `account_number` | `varchar(16)` | yes | Member only. `GYM-00000`, from a PostgreSQL sequence. Never used again |
| `birth_date` | `date` | yes | Member only |
| `emergency_contact_name` | `varchar(200)` | yes | Member only |
| `emergency_contact_number` | `varchar(11)` | yes | Member only. 11 digits |
| `consented_at` | `timestamptz` | yes | Member only. Agreed to the privacy notice |
| `reminders_stopped_at` | `timestamptz` | yes | Member only. Replied STOP |
| `is_active` | `boolean` | no | Default `true`. Accounts are turned off, never deleted |
| `last_seen_at` | `timestamptz` | yes | |

**Constraints:**
- `uq_users_account_number` (`account_number`)
- `ck_users_email` (`email = lower(email)`)
- `ck_users_contact_number` (`contact_number ~ '^[0-9]{11}$'`)
- `ck_users_account_number` (`account_number ~ '^GYM-[0-9]{5,}$'`)
- `ck_users_emergency_contact_number` (`emergency_contact_number ~ '^[0-9]{11}$'`)
- `ck_users_consented_at` (`num_nonnulls(account_number, birth_date, emergency_contact_name, emergency_contact_number, consented_at) in (0, 5)`). A member has all five; anyone else has none

**Indexes:**
- `uq_users_email` (`email`), unique, `where deleted_at is null` — sign in by email
- `uq_users_contact_number` (`contact_number`), unique, `where deleted_at is null` — sign in, check in and find a member by number
- `ix_users_name` (`name gin_trgm_ops`), GIN — find a member by part of a name (FR-6, FR-16)

### `identity.roles`
Admin, Staff, Coach, Member. FR-4.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `name` | `varchar(32)` | no | `admin`, `staff`, `coach`, `member` |

**Constraints:** `uq_roles_name` (`name`), `ck_roles_name` (`name in ('admin', 'staff', 'coach', 'member')`)

### `identity.roles_users`
Which roles a person has; one person can have several. FR-4. No audit columns.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `id` | `uuid` | no | Primary key, generated |
| `role_id` | `uuid` | no | → `identity.roles`, `restrict` |
| `user_id` | `uuid` | no | → `identity.users`, `cascade` |

**Constraints:** `uq_roles_users_role_id_user_id` (`role_id`, `user_id`)

**Indexes:** `ix_roles_users_user_id` (`user_id`) — the roles of the person signing in

### `identity.body_measurements`
Latest height and weight, only when the person ticks the box. FR-28. Hard deleted.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `user_id` | `uuid` | no | → `identity.users`, `cascade` |
| `height_cm` | `numeric(5, 2)` | no | Always stored in metric |
| `weight_kg` | `numeric(5, 2)` | no | |

**Constraints:** `uq_body_measurements_user_id` (`user_id`), `ck_body_measurements_height_cm` (`height_cm > 0`), `ck_body_measurements_weight_kg` (`weight_kg > 0`)

## billing

### `billing.packages`
What the gym sells. FR-8, FR-26.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `name` | `varchar(100)` | no | |
| `kind` | `text` | no | `day_pass`, `membership`, `coaching`. Cannot change once sold |
| `length` | `integer` | no | Sessions for `coaching`, days for the others |
| `price` | `numeric(19, 4)` | no | Today's price; what was paid is on the payment |
| `currency` | `char(3)` | no | Default `PHP` |
| `is_on_sale` | `boolean` | no | Default `false`. Off means hidden |

**Constraints:** `uq_packages_name` (`name`), `ck_packages_kind` (`kind in ('day_pass', 'membership', 'coaching')`), `ck_packages_length` (`length > 0 and (kind <> 'day_pass' or length = 1)`), `ck_packages_price` (`price >= 0`), `ck_packages_currency` (`currency = 'PHP'`)

### `billing.payments`
Every payment taken at the desk. FR-11, FR-12, FR-29. The time paid is `created_at`.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `member_user_id` | `uuid` | yes | Id from `identity.users`, no foreign key |
| `guest_id` | `uuid` | yes | Id from `attendance.guests`, no foreign key |
| `package_id` | `uuid` | no | → `billing.packages`, `restrict` |
| `item_name` | `varchar(150)` | no | As sold: `Monthly, renewal` |
| `amount` | `numeric(19, 4)` | no | The price that day |
| `currency` | `char(3)` | no | Default `PHP` |
| `method` | `text` | no | `cash`, `gcash` |
| `received_by_user_id` | `uuid` | no | Id from `identity.users`, no foreign key |
| `cancelled_at` | `timestamptz` | yes | |
| `cancelled_by_user_id` | `uuid` | yes | Id from `identity.users`, no foreign key. The Admin whose password was given |
| `cancel_reason` | `text` | yes | |

**Constraints:**
- `ck_payments_member_user_id_guest_id` (`num_nonnulls(member_user_id, guest_id) = 1`)
- `ck_payments_amount` (`amount >= 0`)
- `ck_payments_currency` (`currency = 'PHP'`)
- `ck_payments_method` (`method in ('cash', 'gcash')`)
- `ck_payments_cancelled_at` (`num_nonnulls(cancelled_at, cancelled_by_user_id, cancel_reason) in (0, 3)`)

**Indexes:**
- `ix_payments_created_at` (`created_at`) — today's payments; sales per day and month
- `ix_payments_member_user_id_created_at` (`member_user_id`, `created_at`) — payments on a member's profile
- `ix_payments_guest_id_created_at` (`guest_id`, `created_at`) — a guest's payments, also after joining
- `ix_payments_package_id_created_at` (`package_id`, `created_at`) — sold this month, per package
- `ix_payments_received_by_user_id_created_at` (`received_by_user_id`, `created_at`) — totals per person per day

### `billing.memberships`
A membership a member bought. FR-5, FR-9, FR-10.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `member_user_id` | `uuid` | no | Id from `identity.users`, no foreign key |
| `package_id` | `uuid` | no | → `billing.packages`, `restrict`. Kind `membership` |
| `payment_id` | `uuid` | no | → `billing.payments`, `restrict` |
| `starts_on` | `date` | no | In `Asia/Manila` |
| `ends_on` | `date` | no | Start + length − 1 day, as sold |
| `cancelled_at` | `timestamptz` | yes | Set in the transaction that cancels its payment |

**Constraints:**
- `uq_memberships_payment_id` (`payment_id`)
- `ck_memberships_ends_on` (`ends_on >= starts_on`)
- `ex_memberships_member_user_id_starts_on_ends_on`: `exclude using gist (member_user_id with =, daterange(starts_on, ends_on, '[]') with &&) where (cancelled_at is null) deferrable initially deferred`. Needs `btree_gist`

**Indexes:**
- `ix_memberships_member_user_id_ends_on` (`member_user_id`, `ends_on`) — a member's status and history
- `ix_memberships_ends_on` (`ends_on`), `where cancelled_at is null` — the renewal list and the reminder job
- `ix_memberships_package_id` (`package_id`) — was this package ever sold

### `billing.coaching_packs`
Coaching sessions a member bought, for one coach. FR-20, FR-21.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `member_user_id` | `uuid` | no | Id from `identity.users`, no foreign key |
| `package_id` | `uuid` | no | → `billing.packages`, `restrict`. Kind `coaching` |
| `payment_id` | `uuid` | no | → `billing.payments`, `restrict` |
| `coach_user_id` | `uuid` | no | Id from `identity.users`, no foreign key. An Admin can change it |
| `session_count` | `integer` | no | Sessions bought, as sold |

**Constraints:** `uq_coaching_packs_payment_id` (`payment_id`), `ck_coaching_packs_session_count` (`session_count > 0`)

**Indexes:**
- `ix_coaching_packs_member_user_id` (`member_user_id`) — sessions left for a member
- `ix_coaching_packs_coach_user_id` (`coach_user_id`) — a coach's clients
- `ix_coaching_packs_package_id` (`package_id`) — was this package ever sold

## attendance

### `attendance.guests`
Walk-ins without an account. FR-14, FR-16.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `name` | `varchar(200)` | no | |
| `contact_number` | `varchar(11)` | no | 11 digits |
| `email` | `varchar(320)` | yes | Lowercase |
| `consented_at` | `timestamptz` | no | Agreed to the privacy notice |
| `member_user_id` | `uuid` | yes | Id from `identity.users`, no foreign key. Set when Staff confirm the guest is this member |

**Constraints:** `uq_guests_contact_number` (`contact_number`), `ck_guests_contact_number` (`contact_number ~ '^[0-9]{11}$'`), `ck_guests_email` (`email = lower(email)`)

**Indexes:**
- `ix_guests_member_user_id` (`member_user_id`) — a member's visits and payments from before joining

### `attendance.opening_hours`
Weekly hours and holidays. FR-18, FR-26, and when open check-ins are closed.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `weekday` | `smallint` | yes | 1 (Monday) to 7 (Sunday) |
| `holiday_date` | `date` | yes | Wins over the weekday |
| `opening_time` | `time` | yes | In `Asia/Manila`. Both times empty: closed that day |
| `closing_time` | `time` | yes | |

**Constraints:**
- `uq_opening_hours_weekday` (`weekday`)
- `uq_opening_hours_holiday_date` (`holiday_date`)
- `ck_opening_hours_weekday` (`weekday between 1 and 7`)
- `ck_opening_hours_weekday_holiday_date` (`num_nonnulls(weekday, holiday_date) = 1`)
- `ck_opening_hours_closing_time` (`num_nonnulls(opening_time, closing_time) in (0, 2) and (closing_time is null or closing_time > opening_time)`)

## coaching

### `coaching.coach_availabilities`
When a coach is open for sessions. FR-19, FR-20, FR-26.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `coach_user_id` | `uuid` | no | Id from `identity.users`, no foreign key |
| `weekday` | `smallint` | yes | 1 to 7, repeats every week |
| `available_date` | `date` | yes | One date only |
| `start_time` | `time` | no | In `Asia/Manila` |
| `end_time` | `time` | no | |
| `session_minutes` | `integer` | no | Length of each session |

**Constraints:**
- `ck_coach_availabilities_weekday` (`weekday between 1 and 7`)
- `ck_coach_availabilities_weekday_available_date` (`num_nonnulls(weekday, available_date) = 1`)
- `ck_coach_availabilities_end_time` (`end_time > start_time`)
- `ck_coach_availabilities_session_minutes` (`session_minutes > 0`)

**Indexes:**
- `ix_coach_availabilities_coach_user_id_weekday` (`coach_user_id`, `weekday`) — a coach's weekly times
- `ix_coach_availabilities_coach_user_id_available_date` (`coach_user_id`, `available_date`) — a coach's times on one date

### `coaching.coaching_sessions`
Booked sessions. FR-20, FR-21. The member is the pack's member.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `coaching_pack_id` | `uuid` | no | Id from `billing.coaching_packs`, no foreign key |
| `coach_user_id` | `uuid` | no | Id from `identity.users`, no foreign key. Who coached it; stays when the pack moves to another coach |
| `starts_at` | `timestamptz` | no | |
| `ends_at` | `timestamptz` | no | |
| `type` | `varchar(50)` | no | `Strength`, `Mobility` |
| `status` | `text` | no | Default `scheduled`; then `done`, `missed` or `cancelled` |
| `cancelled_at` | `timestamptz` | yes | |
| `is_returned` | `boolean` | yes | Set on cancelling: did the session go back to the pack |

**Constraints:**
- `ck_coaching_sessions_ends_at` (`ends_at > starts_at`)
- `ck_coaching_sessions_status` (`status in ('scheduled', 'done', 'missed', 'cancelled')`)
- `ck_coaching_sessions_cancelled_at` (`(status = 'cancelled') = (cancelled_at is not null)`)
- `ck_coaching_sessions_is_returned` (`(status = 'cancelled') = (is_returned is not null)`)
- `ex_coaching_sessions_coach_user_id_starts_at_ends_at`: `exclude using gist (coach_user_id with =, tstzrange(starts_at, ends_at) with &&) where (status <> 'cancelled')`. Needs `btree_gist`

**Indexes:**
- `ix_coaching_sessions_coach_user_id_starts_at` (`coach_user_id`, `starts_at`) — a coach's week; taken times
- `ix_coaching_sessions_coaching_pack_id_starts_at` (`coaching_pack_id`, `starts_at`) — a member's sessions; sessions left
- `ix_coaching_sessions_starts_at` (`starts_at`), `where status = 'scheduled'` — the "session in 1 hour" job

## notifications

### `notifications.reminder_settings`
One row: how renewal reminders are sent. FR-22.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `is_enabled` | `boolean` | no | Default `true` |
| `is_7_days_before_enabled` | `boolean` | no | Default `true` |
| `is_3_days_before_enabled` | `boolean` | no | Default `true` |
| `is_end_day_enabled` | `boolean` | no | Default `false` |
| `is_3_days_after_enabled` | `boolean` | no | Default `true` |
| `is_app_enabled` | `boolean` | no | Default `true`. The bell, and a phone alert if allowed |
| `is_text_enabled` | `boolean` | no | Default `true` |
| `is_email_enabled` | `boolean` | no | Default `true` |
| `send_time` | `time` | no | In `Asia/Manila`. Default `10:00` |
| `message` | `text` | no | With `[first name]`, `[package]`, `[end date]` |

**Constraints:** `ck_reminder_settings_send_time` (`send_time between '08:00' and '20:00'`)

**Indexes:** `uq_reminder_settings_singleton` (`(true)`), unique — only one row

### `notifications.notifications`
Everything sent to a person, one row per channel. FR-22 to FR-24.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `user_id` | `uuid` | no | Id from `identity.users`, no foreign key |
| `kind` | `varchar(48)` | no | `renewal_reminder`, `session_cancelled` |
| `channel` | `text` | no | `app`, `push`, `text`, `email` |
| `title` | `varchar(200)` | no | |
| `body` | `text` | no | Never a password link or a code |
| `status` | `text` | no | Default `pending`; then `sent` or `failed` |
| `failure_reason` | `text` | yes | `wrong number` |
| `sent_at` | `timestamptz` | yes | |
| `read_at` | `timestamptz` | yes | Bell only |
| `dismissed_at` | `timestamptz` | yes | The member closed the notice |
| `membership_id` | `uuid` | yes | Id from `billing.memberships`, no foreign key. The membership a reminder is about |
| `reminder_offset_days` | `smallint` | yes | `-7`, `-3`, `0`, `3`. Empty when Staff sent it by hand |

**Constraints:**
- `uq_notifications_membership_id_reminder_offset_days_channel` (`membership_id`, `reminder_offset_days`, `channel`). One automatic reminder per membership, day and channel; empty values do not clash
- `ck_notifications_channel` (`channel in ('app', 'push', 'text', 'email')`)
- `ck_notifications_status` (`status in ('pending', 'sent', 'failed')`)
- `ck_notifications_failure_reason` (`(status = 'failed') = (failure_reason is not null)`)
- `ck_notifications_reminder_offset_days` (`reminder_offset_days in (-7, -3, 0, 3) and membership_id is not null or reminder_offset_days is null`)

**Indexes:**
- `ix_notifications_user_id_created_at` (`user_id`, `created_at`) — a person's bell
- `ix_notifications_kind_created_at` (`kind`, `created_at`) — sent and failed this month
- `ix_notifications_created_at` (`created_at`), `where status = 'pending'` — what is still to send

### `notifications.push_subscriptions`
Phones that allow alerts. FR-23.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `user_id` | `uuid` | no | Id from `identity.users`, no foreign key |
| `endpoint` | `text` | no | From the browser |
| `keys` | `jsonb` | no | The browser's shape, not ours |

**Constraints:** `uq_push_subscriptions_endpoint` (`endpoint`)

**Indexes:** `ix_push_subscriptions_user_id` (`user_id`) — the phones of the person to alert

## messenger

### `messenger.messenger_connections`
The gym's Facebook Page and the assistant's settings. FR-25, FR-26.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `page_id` | `varchar(64)` | no | Facebook's id |
| `page_name` | `varchar(200)` | no | |
| `token_reference` | `text` | yes | Where the token is in the secret store. Never the token. Empty when the Page is disconnected |
| `is_enabled` | `boolean` | no | Default `false` until tested and turned on |
| `can_answer_opening_hours` | `boolean` | no | Default `true` |
| `can_answer_prices` | `boolean` | no | Default `true` |
| `can_answer_how_busy` | `boolean` | no | Default `true` |
| `can_answer_coaching_times` | `boolean` | no | Default `true` |
| `can_answer_sign_up` | `boolean` | no | Default `true` |
| `is_handover_on_request` | `boolean` | no | Default `true`. They ask for a person |
| `is_handover_on_doubt` | `boolean` | no | Default `true`. The assistant is not sure |
| `is_handover_on_sensitive` | `boolean` | no | Default `true`. Complaint, refund or injury |
| `answer_schedule` | `text` | no | Default `always`. See Open questions |
| `first_message` | `text` | no | |
| `last_tested_at` | `timestamptz` | yes | |

**Indexes:** `uq_messenger_connections_singleton` (`(true)`), unique — only one connected Page

### `messenger.messenger_conversations`
Who asked about what and who handled it. No message text. FR-25, FR-26.

| Column | Type | Null | Rule |
|--------|------|------|------|
| `messenger_connection_id` | `uuid` | no | → `messenger.messenger_connections`, `restrict` |
| `sender_id` | `varchar(64)` | no | Facebook's id for the person |
| `first_name` | `varchar(100)` | no | |
| `topic` | `varchar(100)` | yes | `Monthly price` |
| `status` | `text` | no | Default `bot`; `waiting_for_staff`, `staff_replied` |
| `last_message_at` | `timestamptz` | no | The 24-hour and 7-day limits count from here |

**Constraints:** `ck_messenger_conversations_status` (`status in ('bot', 'waiting_for_staff', 'staff_replied')`)

**Indexes:**
- `ix_messenger_conversations_connection_id_last_message_at` (`messenger_connection_id`, `last_message_at`) — today's conversations, and those waiting
- `ix_messenger_conversations_sender_id_last_message_at` (`sender_id`, `last_message_at`) — the person's current conversation

## public

### `public.audit_events`
Who did what and when, for every domain. FR-30. Columns, indexes and the append-only grant are in
[04-schema.md](../../api/context/04-schema.md), under "Default table: `audit_events`".

It is also the only record of check-ins and check-outs (FR-14 to FR-18); there is no `visits` table:

| Column | For a check-in or check-out |
|--------|-----------------------------|
| `action` | `visit.request`, `visit.check_in`, `visit.leave_request`, `visit.check_out`, `visit.close`, `visit.undo` |
| `occurred_at` | When it happened |
| `target_type`, `target_id` | The person: `users` for a member, `guests` for a guest. Empty while a name that doesn't match waits for Staff |
| `target_label` | The person's name, or the name typed on the form |
| `actor_id` | Who did it: the member, or the Staff who settled it |
| `session_hash` | The hash of the phone's visit code, for a guest |
| `changes` | `visit_id` (the same in every event of one visit), `contact_number`, `method` (`app`, `qr_form`, `staff`), `consented_at`, and `payment_id` for a day pass |

Where a person is now is the last event of their last `visit_id`. A visit with `visit.undo` as its last event does not count.

## Cross-domain links

**No foreign key crosses a domain.** These columns hold an id from another domain, and the database
does not check them. The service that writes the row asks the other domain's service whether the id
exists, in the same transaction. An index on one of these columns is on the table's own rows and
does not touch the other domain.

| From | Id from | On delete | Why |
|------|---------|-----------|-----|
| `billing.memberships.member_user_id` | `identity.users` | No foreign key | Whose membership |
| `billing.coaching_packs.member_user_id` | `identity.users` | No foreign key | Whose sessions |
| `billing.coaching_packs.coach_user_id` | `identity.users` | No foreign key | The one coach it is for |
| `billing.payments.member_user_id` | `identity.users` | No foreign key | Who paid |
| `billing.payments.guest_id` | `attendance.guests` | No foreign key | Who paid |
| `billing.payments.received_by_user_id` | `identity.users` | No foreign key | Who took the money |
| `billing.payments.cancelled_by_user_id` | `identity.users` | No foreign key | Who cancelled it |
| `attendance.guests.member_user_id` | `identity.users` | No foreign key | The member this guest became |
| `coaching.coach_availabilities.coach_user_id` | `identity.users` | No foreign key | The coach |
| `coaching.coaching_sessions.coach_user_id` | `identity.users` | No foreign key | The coach |
| `coaching.coaching_sessions.coaching_pack_id` | `billing.coaching_packs` | No foreign key | The pack it uses |
| `notifications.notifications.user_id` | `identity.users` | No foreign key | Who gets it |
| `notifications.notifications.membership_id` | `billing.memberships` | No foreign key | What the reminder is about |
| `notifications.push_subscriptions.user_id` | `identity.users` | No foreign key | Means nothing without the person |

## Rules and where they are enforced

| Requirement or rule | Enforced by |
|---------------------|-------------|
| Active, expiring or expired; end date = start + length − 1 | Service: status from `starts_on` and `ends_on`, never stored |
| A member never has two memberships at once | `ex_memberships_member_user_id_starts_on_ends_on` |
| A renewal starts today if expired, else the day after the end | Service |
| A day pass never makes a membership | Service, from `packages.kind` |
| A guest buys only a day pass | Service |
| A package's kind matches what it creates | Service |
| Payments are never deleted | Service has no delete; grant the application role no `delete` on `billing.payments` |
| Cancelling needs an Admin's password and a reason | Service checks the password; `ck_payments_cancelled_at` keeps who, when and why together |
| Cancelling reverses the membership | Service, one transaction: sets `memberships.cancelled_at` and moves later memberships earlier, with audit events. The exclusion constraint is checked at commit |
| Cancelling a coaching pack's payment | Service: the pack stops counting, and its scheduled sessions are cancelled |
| A price change applies to new purchases | `payments.amount` and `item_name`, `memberships.ends_on` and `coaching_packs.session_count` keep what was sold |
| A sold package is hidden, not deleted | Service. Foreign keys from payments, memberships and coaching packs `restrict` it |
| Sales per day, per month and per person | Service: added up from `billing.payments`, without cancelled ones. Never stored |
| One open visit per number | Service, under a lock on the number: reads the last event before it writes the next. The database cannot refuse a second one |
| A repeat within 2 hours warns Staff | Service |
| A guest is checked in only after paying; an expired member renews or pays | Service, with `payment_id` in the `visit.check_in` event |
| One day pass covers one visit | Service: looks for another check-in with the same `payment_id` that was not undone |
| A name that doesn't match waits, and the page doesn't say why | Service: a `visit.request` event with no `target_id`, and one answer for every case |
| Open visits close at closing time | Job: writes `visit.close`. A visit closed while waiting has no `visit.check_in`, so it is never counted |
| Undo a check-in | Service: writes `visit.undo`; no event is ever changed or removed. The day pass can be used again |
| A guest who joins keeps their history | Service sets `guests.member_user_id` after Staff confirm; old rows do not change |
| No guest or member without consent | `guests.consented_at` is required, `ck_users_consented_at` requires it for a member, and the service checks it for the form |
| A coach has one session at a time | `ex_coaching_sessions_coach_user_id_starts_at_ends_at` |
| A pack is booked only with its coach | Service compares `coach_user_id` when booking |
| Sessions left | Service: `session_count` minus sessions that are not returned. It locks the pack row, so the last session is not booked twice |
| Cancelling 12 hours ahead, or by the coach, returns the session | Service sets `is_returned` |
| An expired member renews before the session | Service |
| No reminder twice | `uq_notifications_membership_id_reminder_offset_days_channel` |
| No reminders before 8 AM or after 8 PM | `ck_reminder_settings_send_time`; the service checks reminders sent by hand |
| STOP ends reminders | Service reads `users.reminders_stopped_at` |
| A PIN is unique among active Staff | Service checks it against each active hash: salted hashes cannot be compared by the database |
| The tablet locks after 5 wrong PINs | Service: counts failed PIN events in `public.audit_events` since the last right PIN or unlock |
| A PIN works only on the front desk tablet | Service: compares the tablet's token with a secret in the API's settings |
| One Facebook Page; one set of reminder settings | `uq_messenger_connections_singleton`, `uq_reminder_settings_singleton` |
| Disconnecting the Page | Service: the row stays, so past conversations stay. `is_enabled` is off, `token_reference` is emptied and the token is removed from the secret store. Connecting again updates the same row |
| Health data is hard deleted and never logged | Service; `changes` holds no value |
| Turning off an account | `users.is_active`. Nothing is deleted, so its rows stay. The service must check it at every token refresh, because no stored session can be revoked |
| A password link works once and ends after 24 hours | Service, nothing stored: the link carries the user's id, when it ends and a signature over both plus `users.password_hash`, `password_changed_at`, `email` and `contact_number`. Setting the password changes them, so the link stops matching. The new password is saved only if `password_changed_at` is still what the link was checked against |
| A password change ends older sessions | Service: at every refresh, refuses a token issued before `users.password_changed_at` |
| An id from another domain exists | Service: asks the other domain's service before writing |
| A row another domain points to is never hard deleted | Service: users, guests, payments and memberships have no hard delete; grant the application role no `delete` on them |
| Deleting a row | Service: really deleted, with an `audit_events` row in the same transaction. Only never-sold packages, availability, opening hours, body measurements and push subscriptions are ever deleted |

## Decisions

| Decision | Why | Alternative rejected |
|----------|-----|----------------------|
| No `members` table: its columns are on `users` | Owner's decision, for now. One row holds the whole person. Memberships and coaching packs lose their foreign key to the member, because `users` is in another domain | A `members` table with only member columns, or a `members` domain, as [00-project-overview.md](../../context/00-project-overview.md) lists |
| `member_user_id` in place of `member_id` | It holds a user's id, named like `coach_user_id` | `member_id`, with no table called `members` |
| `body_measurements` is a table in `identity`, not in `calculators` | Owner's decision, for now. It can then have a real foreign key to the user | A `calculators` domain that owns it, as [00-project-overview.md](../../context/00-project-overview.md) lists |
| No foreign key crosses a domain | Owner's decision: domains must not depend on each other's tables. It also matches the rule that a domain calls another's service, never its tables | Foreign keys across domains, where the database blocks an id that does not exist |
| No index on `cancelled_by_user_id`, `handled_by_user_id` | They are not foreign keys, and no screen searches by them | An index on every id |
| A day pass is only a payment, linked to a check-in | Owner's decision. A ₱150 pass must not make someone "expiring" and send reminders | A one-day membership |
| `packages.kind` in place of `unit` | A 1-day pass and a membership in days are now different things. The unit follows from the kind | `unit` (`day`, `session`) alone; keeping both, where one depends on the other |
| No table for shifts or a daily cash count | Owner's decision: totals come from the actual sales, and each payment records who received it | `shifts` or `daily_closings`, which also keep the cash counted in the drawer |
| `guests.member_user_id` | Owner's decision: a guest's history follows them. Old rows stay as they were | Rewriting old visits and payments |
| No photo: `users.photo_name` is left out | Owner's decision. People are shown by their initials | `photo_name` on `users`, with the photo outside the database |
| No `version` column | Owner's decision. When two people edit the same row at once, the last save wins and nobody is warned. | `version` on every table, which refuses the older save |
| `deleted_at` and `deleted_by` only on `users` | Owner's decision: who deleted what is in `audit_events`. A deleted row cannot be brought back. | Soft delete on every table |
| `audit_events` is in `public` | Owner's decision. It belongs to no domain: `core/audit.py` writes it for all of them, and the model in the schema file names no schema | An `audit` schema with this one table |
| No `visits` table: check-ins are read from `audit_events` | Owner's decision: the two repeated each other. The database no longer refuses a second open visit or a day pass used twice, and who is in the gym now, streaks and peak hours are worked out from events. **Departs from** the schema file, which suggests `visits` | `visits`, one row for each check-in to check-out, with the audit event beside it |
| One `billing` domain in place of `memberships` and `sales` | Owner's decision. A payment, what it bought and the package now have real foreign keys between them | Two domains, as [00-project-overview.md](../../context/00-project-overview.md) lists |
| No `password_links` table: the link is signed | Owner's decision. A new link does not end an older one: both work until one is used or 24 hours pass. A single link cannot be cancelled | A table with each link's hash, which ends older links at once |
| No refunds table | Owner's decision: a payment is cancelled only to fix a mistake, such as a duplicate | `billing.refunds` |
| `memberships.cancelled_at` repeats the payment's | An exclusion constraint cannot read another table, and a cancelled membership must not block a new one. Both are set in one transaction. **Departs from** the schema file's denormalization rule, so it needs a line in [01-architecture.md](../../api/context/01-architecture.md) | Checking overlaps only in the service |
| `coaching_packs` is its own table | It has a coach and a count, and no dates | `memberships` with half its columns empty |
| A pack belongs to one coach | Owner's decision | Any coach |
| `coaching_sessions` has no `member_user_id` | The pack already says who the member is (third normal form) | Repeating it |
| `ends_at` in place of `minutes` on sessions | PostgreSQL can then block overlapping sessions, not only equal start times | Unique on coach and start time |
| `specialty` is a column on `users` | Owner's decision: a coach's profile is already on `users`, and this is the only extra detail. Empty for everyone else | A `coach_profiles` table |
| Settings are boolean columns | The choices are fixed and the service reads each one; the schema file keeps `jsonb` for shapes that aren't ours | `days`, `channels`, `answers`, `handover_rules` as `jsonb` |
| `opening_time`, `start_time`, `send_time`, `holiday_date` | The schema file keeps `_at` for `timestamptz`; these are a time of day or a date | `opens_at`, `starts_at`, `send_at`, as suggested there |
| `created_by` is a fixed system id when nobody is signed in | The public form, the webhook and jobs have no user, and the column is required. The id is a constant in `core/` and has no `users` row | Making `created_by` nullable |
| No `refresh_tokens` table | Owner's decision: the refresh token is kept in the Next.js `httpOnly` cookie. **Departs from** the schema file, where this table is non-negotiable, and from the sign-in design in [01-architecture.md](../../api/context/01-architecture.md) | A table with only the token's hash, which lets the API end one session and notice a stolen token |
| No `front_desk_devices` table | Owner's decision. One gym has one front desk tablet, so its token can be a setting | A row per tablet, with its own failed tries and lock |
| Devices in "Signed in on" come from `audit_events` | The sign-in event has `user_agent` and `session_hash`. It shows where the person signed in, not whether that session is still open | A sessions table |
| Guest, visit and payment records are kept for good | Owner's decision | Erasing a guest's details after 2 years |
| `ix_messenger_conversations_connection_id_last_message_at` leaves out `messenger_` | The full name is 66 bytes; PostgreSQL allows 63. It is named by hand in the model | The generated name, cut off by PostgreSQL |
| `opening_hours` is a table | Owner's decision: the Admin changes hours and holidays without a developer | Hours in the API's settings |
| Extensions `btree_gist` and `pg_trgm` | For the two exclusion constraints and the name search | Checking overlaps only in the service; a slow scan |

## Open questions

| Question | Assumed for now | What changes otherwise |
|----------|-----------------|------------------------|
| How does the API check a refresh token it does not store? | It becomes a signed JWT with its issue time, checked against `users.is_active` and `users.password_changed_at` | A random token, as the architecture file says now, needs `refresh_tokens` back |
| How does "Sign out everywhere else" work (FR-3)? | It doesn't: no table can end another device's session | A sessions table, or a "signed out before" time on `users` that also ends the current session unless it gets a new token |
| Is there ever more than one front desk tablet? | No: one token in the API's settings, and one lock for all PIN sign-ins | `front_desk_devices` comes back, so each tablet has its own token and lock |
| Where does the Admin set opening hours and holidays? No screen does | A new tab in Settings | Nothing in the tables |
| Do unused coaching sessions expire? | Never | `coaching_packs.expires_on` |
| Can someone leave and come back the same day on one day pass? | No: one pass, one visit | The service checks the date of the pass |
| Which choices are in "When the bot answers"? The screen shows only "Always" | `answer_schedule` is text without a check | `ck_messenger_connections_answer_schedule` with the values |
| Who sets a coach's specialty, and where? No screen does | An Admin, in Staff accounts | Nothing in the tables |
| Is email optional for Staff and Coaches? The Add account screen says so; the requirements don't | Yes | `users.email` becomes required |
| Can a day pass last more than one day, such as a "Weekend pass"? | No: it would be a 2-day membership | `ck_packages_length` allows more |
| Rows per year are not in the requirements | From the sample screens: about 25,000 check-ins (2 or more events each) and 7,000 payments. No partitioning | Partition `audit_events` by month if it is many times larger |

## Coverage

| Requirement | Tables |
|-------------|--------|
| FR-1 | `identity.users` |
| FR-2 | `identity.users`, `public.audit_events`. The tablet's token is a setting, not a row |
| FR-3 | `identity.users`, `public.audit_events`. **"Sign out everywhere else" is not covered**: see Open questions |
| FR-4 | `identity.users`, `identity.roles`, `identity.roles_users` |
| FR-5 | `identity.users`, `billing.memberships`, `billing.payments` |
| FR-6 | `identity.users`, `billing.memberships` |
| FR-7 | `identity.users`, `public.audit_events`, `billing.payments`, `attendance.guests` |
| FR-8 | `billing.packages` |
| FR-9 | `billing.memberships`, `billing.payments` |
| FR-10 | `billing.memberships` |
| FR-11 | `billing.payments` |
| FR-12 | `billing.payments`, `billing.memberships` |
| FR-13 | **Dropped by the owner.** Expected cash per day can still be shown from `billing.payments`; the counted cash, the difference and the note are not kept |
| FR-14 | `public.audit_events`, `attendance.guests` |
| FR-15 | `public.audit_events` |
| FR-16 | `public.audit_events`, `attendance.guests`, `billing.payments` |
| FR-17 | `public.audit_events` |
| FR-18 | `public.audit_events`, `attendance.opening_hours` |
| FR-19 | `coaching.coach_availabilities` |
| FR-20 | `coaching.coaching_sessions`, `identity.users`, `billing.coaching_packs` |
| FR-21 | `coaching.coaching_sessions`, `billing.coaching_packs` |
| FR-22 | `notifications.reminder_settings`, `notifications.notifications` |
| FR-23 | `notifications.notifications`, `notifications.push_subscriptions` |
| FR-24 | `notifications.notifications` |
| FR-25 | `messenger.messenger_connections`, `messenger.messenger_conversations` |
| FR-26 | `messenger.messenger_connections`, `messenger.messenger_conversations`, `billing.packages`, `attendance.opening_hours`, `coaching.coach_availabilities` |
| FR-27 | None: it computes and saves nothing |
| FR-28 | `identity.body_measurements` |
| FR-29 | `billing.payments`, `public.audit_events`. Without the shift report |
| FR-30 | `public.audit_events` |
