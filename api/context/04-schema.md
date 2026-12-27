# Schema

PostgreSQL, through SQLAlchemy models and Alembic revisions. A table changes only through a
revision; nobody edits the database by hand.

## Naming

Every name is lowercase `snake_case`, never quoted, at most 63 bytes.

| Object | Pattern | Example |
|--------|---------|---------|
| Database, schema | Domain name; one schema per domain, `audit_events` in `public` | `identity`, `billing` |
| Table | Plural noun | `purchase_orders` |
| Junction table | Both tables, alphabetical | `roles_users` |
| Primary key | `id`, UUID | `users.id` |
| Foreign key | `<singular table>_id`, with the role in front when needed | `user_id`, `parent_category_id` |
| Column | Singular, descriptive | `unit_price` |
| Boolean | `is_`, `has_`, `can_` | `is_active`, `can_edit` |
| Timestamp | `_at`, `timestamptz`, UTC | `approved_at` |
| Date | `_on` or `_date`, `date` | `expires_on`, `due_date` |
| Time of day | `_time`, `time`, in `Asia/Manila` | `opening_time` |
| Money | `numeric(19, 4)` with a `currency` column — never `float` | `amount` |
| Status | `text` with a `CHECK` constraint, or a lookup table | `status` |
| Primary key constraint | `pk_<table>` | `pk_users` |
| Foreign key constraint | `fk_<source>_<target>`; add the column when two point at the same table | `fk_orders_users`, `fk_orders_users_approved_by` |
| Unique | `uq_<table>_<columns>` | `uq_users_email` |
| Check | `ck_<table>_<column>` | `ck_products_price` |
| Index | `ix_<table>_<columns>` | `ix_orders_user_id_created_at` |
| View | `vw_<description>` | `vw_active_subscriptions` |
| Function | `fn_<action>` | `fn_calculate_tax` |
| Trigger | `tr_<table>_<timing>_<event>` | `tr_orders_after_insert` |

1. No abbreviations a new reader would have to guess: `quantity`, not `qty`
2. No reserved words as names: `user`, `order` and `group` are always plural, `users`
3. `NOT NULL` unless absence means something
4. The constraint and index names come from `naming_convention` on `Base.metadata` in
   `core/models.py`. A second foreign key to the same table is named by hand
5. Views, functions and triggers are created in an Alembic revision

```python
NAMING_CONVENTION = {
    "pk": "pk_%(table_name)s",
    "fk": "fk_%(table_name)s_%(referred_table_name)s",
    "uq": "uq_%(table_name)s_%(column_0_N_name)s",
    "ck": "ck_%(table_name)s_%(constraint_name)s",
    "ix": "ix_%(table_name)s_%(column_0_N_name)s",
}
```

A `CheckConstraint` is given the column as its name — `name="price"` — and becomes `ck_products_price`.

## Normalization

**Third normal form by default:**

1. One value per column: no comma-separated lists, no `phone_1`, `phone_2`. A repeating group is its own table
2. Every column depends on the whole key. In a junction table, a fact about one side lives on that side's table
3. No column depends on another non-key column: store `customer_id`, not the customer's name beside it
4. Many-to-many is a junction table, unique on its pair of foreign keys
5. A total or count is computed by the query, not stored
6. `jsonb` only for data whose shape isn't ours or varies per row. A field that is filtered, joined or validated is a column

**Denormalize only when all of these hold:**

- A measured query is too slow, and an index or a better query did not fix it
- The data is read far more often than it changes
- One place keeps the copy right: the same transaction in the service, a generated column or a materialized view
- The copy, its source and the reason are in Project-specific decisions in [01-architecture.md](01-architecture.md)

A snapshot is not denormalization: the price on an order line, or who the actor was in an
audit event, is a fact about that moment. Store it.

## Indexes

1. Every foreign key, and every id of another domain that a query uses, has an index, unless it is already the first column of another one
2. Other indexes answer a real query: a filter, join or sort an endpoint uses
3. Composite order: columns compared with `=` first, then the range or sort column
4. An index on `(a, b)` already serves `a`. Don't add `(a)`
5. Primary keys and unique constraints have their own index. Don't add a second
6. A column with few values (status, boolean) isn't indexed alone. Use it in a composite or a partial index
7. On `users`, unique among live rows is a partial unique index `where deleted_at is null`, so a deleted value can be used again
8. B-tree by default. GIN for `jsonb`, arrays, full-text and trigram search (`ilike '%…%'`)
9. Every index slows writes. Prove a new one with `explain (analyze, buffers)`, and drop unused ones
10. On a large live table, build it with `create index concurrently`

## Audit columns (every table, non-negotiable)

Every table except `audit_events` and `roles_users` carries these, by inheriting `AuditBase` in `core/models.py`:

| Column | Type | Rule |
|--------|------|------|
| `id` | `uuid` | Primary key, generated |
| `created_at` | `timestamptz` | Set on insert, never changed |
| `created_by` | `uuid` | The user who created it, from the token. Never from the request body. When nobody is signed in (public form, webhook, job), a fixed system id, a constant in `core/` with no `users` row |
| `updated_at` | `timestamptz` | Set on every update |
| `updated_by` | `uuid` | The user who last changed it, or the system id |

Only `users` also has `deleted_at` (`timestamptz`) and `deleted_by` (`uuid`), both nullable; its
queries exclude deleted rows by default. In every other table a delete removes the row, and
`audit_events` records who deleted it and when, in the same transaction.

There is no row version: when two people edit the same row at once, the last save wins.

## Default table: `audit_events` (every project, non-negotiable)

One table for every change to business data and every security event: when, where, who and
what, following the OWASP Logging Cheat Sheet and OWASP Top 10:2025 A09. The model is in
`core/models.py`:

```python
class AuditEvent(Base):
    __tablename__ = "audit_events"

    id: Mapped[UUID] = mapped_column(primary_key=True, server_default=func.gen_random_uuid())
    occurred_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    recorded_at: Mapped[datetime] = mapped_column(DateTime(timezone=True), server_default=func.now())
    occurred_date: Mapped[date | None] = mapped_column(Computed("(occurred_at AT TIME ZONE 'UTC')::date"))
    occurred_time: Mapped[time | None] = mapped_column(Computed("(occurred_at AT TIME ZONE 'UTC')::time"))
    action: Mapped[str] = mapped_column(String(48))
    outcome: Mapped[str] = mapped_column(String(16))
    severity: Mapped[str] = mapped_column(String(16))
    reason: Mapped[str | None] = mapped_column(Text)
    actor_type: Mapped[str] = mapped_column(String(16))
    actor_id: Mapped[UUID | None]
    actor_email: Mapped[str | None] = mapped_column(String(320))
    actor_role: Mapped[str | None] = mapped_column(String(32))
    session_hash: Mapped[str | None] = mapped_column(CHAR(64))
    target_type: Mapped[str | None] = mapped_column(String(48))
    target_id: Mapped[UUID | None]
    target_label: Mapped[str | None] = mapped_column(Text)
    changes: Mapped[dict[str, Any] | None] = mapped_column(JSONB(none_as_null=True))
    source_ip: Mapped[str | None] = mapped_column(INET)
    geo_country: Mapped[str | None] = mapped_column(String(64))
    geo_city: Mapped[str | None] = mapped_column(String(128))
    user_agent: Mapped[str | None] = mapped_column(Text)
    request_id: Mapped[UUID | None]
    http_method: Mapped[str | None] = mapped_column(String(8))
    http_path: Mapped[str | None] = mapped_column(Text)
    http_status: Mapped[int | None]
    page_path: Mapped[str | None] = mapped_column(Text)
    service: Mapped[str] = mapped_column(String(32))
    source: Mapped[str | None] = mapped_column(String(16))
    version: Mapped[str | None] = mapped_column(String(32))
    environment: Mapped[str | None] = mapped_column(String(16))

    __table_args__ = (
        Index(None, "occurred_at"),
        Index(None, "occurred_date"),
        Index(None, "request_id"),
        Index(None, "action", "occurred_at"),
        Index(None, "actor_id", "occurred_at"),
        Index(None, "target_type", "target_id", "occurred_at"),
    )
```

| Column | Values |
|--------|--------|
| `action` | `<resource>.<verb>`: `invoice.approve`, `access.denied` |
| `outcome` | `success`, `failure`, `denied` |
| `severity` | `info`, `warning`, `error`, `critical` |
| `actor_type` | `user`, `service`, `system`, `anonymous` |
| `actor_id`, `actor_email` | The token's `sub`; the email when the token has it |
| `session_hash` | SHA-256 of the token's `sid`, never the id or a token |
| `target_type`, `target_label` | The table name; what a person calls the row: `INV-0042` |
| `changes` | Changed fields only: `{"status": {"before": "draft", "after": "approved"}}` |
| `source_ip` | The client's address, from a trusted proxy only |
| `request_id` | Matches `X-Request-ID` |
| `http_path` | Without the query string |
| `source` | `web`, `api`, `job` |
| `version` | The application's version, not a row version |

- **Append only.** The application role may insert and select, never update or delete. The
  grant is `op.execute` in the Alembic revision. The table inherits `Base`, not `AuditBase`
- `occurred_date` and `occurred_time` are generated by PostgreSQL in UTC; the application never
  writes them
- No foreign keys: an event outlives the row and the user it names
- Only `core/audit.py` writes it. A business change and its event commit in the same
  transaction. A failed or denied event is committed on its own, so a rollback does not erase it
- Never a password, token, key or full card number, in any column. A secret field in
  `changes` is recorded as changed, without its values

## Identity tables (every project, non-negotiable)

They belong to the `identity` domain. `users` and `roles` inherit `AuditBase`; the user who
registers alone is their own `created_by`.

| Table | Key columns |
|-------|-------------|
| `users` | `email` `varchar(320)`, lowercase, nullable, unique among live rows; `name`; `contact_number` `varchar(11)`, unique among live rows; `password_hash` `text`, empty until a password is set; `pin_hash`, nullable; `is_active`; `password_changed_at`; `sessions_ended_at`; `last_seen_at` |
| `roles` | `name` `varchar(32)`, unique: `admin`, `staff`, `coach`, `member` |
| `roles_users` | `role_id`, `user_id`, unique together |

There is no `refresh_tokens` table: the owner decided the refresh token lives only in the web
app's cookie. How it is checked is in [01-architecture.md](01-architecture.md) — Authentication.

## Suggested tables
<!-- open: one table per entity from the product requirements — name, purpose, key columns and relations; audit columns are implied -->
Every column, constraint and index is in
[the database design](../../docs/erd/database-design.md); this is the summary. Money is in `PHP`.
An id marked * is of another domain, so it has no foreign key.

| Table | Purpose | Key columns | Relations |
|-------|---------|-------------|-----------|
| `identity.users`, extra | Member profile (FR-5), coach (FR-20) | `account_number` unique, `birth_date`, `emergency_contact_name`, `emergency_contact_number`, `consented_at`, `reminders_stopped_at`; `specialty` | — |
| `identity.body_measurements` | Latest only, hard deleted (FR-28) | `height_cm`, `weight_kg` | `user_id` unique |
| `billing.packages` | What is sold (FR-8) | `name` unique, `kind` (`day_pass`, `membership`, `coaching`), `length`, `price`, `is_on_sale` | — |
| `billing.payments` | Money received (FR-11) | `item_name`, `amount`, `method`, `cancelled_at`, `cancel_reason` | `member_user_id`* or `guest_id`*, `package_id`, `received_by_user_id`*, `cancelled_by_user_id`* |
| `billing.memberships` | A membership a member bought (FR-9) | `starts_on`, `ends_on`, `cancelled_at`; dates never overlap for one member | `member_user_id`*, `package_id`, `payment_id` unique |
| `billing.coaching_packs` | Sessions bought, with one coach (FR-20) | `session_count` | `member_user_id`*, `coach_user_id`*, `package_id`, `payment_id` unique |
| `attendance.guests` | Walk-ins (FR-14) | `name`, `email` unique, `contact_number` nullable, unique when given, `consented_at` | `member_user_id`*, once they join |
| `attendance.opening_hours` | Weekly hours, holidays (FR-26) | `weekday` or `holiday_date`, `opening_time`, `closing_time` | — |
| `coaching.coach_availabilities` | Open times (FR-19) | `weekday` or `available_date`, `start_time`, `end_time`, `session_minutes` | `coach_user_id`* |
| `coaching.coaching_sessions` | Reservations (FR-20) | `starts_at`, `ends_at`, `type`, `status`, `cancelled_at`, `is_returned`; times never overlap for one coach | `coaching_pack_id`*, `coach_user_id`* |
| `notifications.reminder_settings` | One row (FR-22) | `is_enabled`, one boolean per day and channel, `send_time`, `message` | — |
| `notifications.notifications` | Bell and deliveries (FR-23) | `kind`, `channel`, `title`, `body`, `status`, `failure_reason`, `read_at`, `dismissed_at`, `reminder_offset_days` | `user_id`*, `membership_id`* |
| `notifications.push_subscriptions` | Phones that allow alerts | `endpoint` unique, `keys` | `user_id`* |
| `messenger.messenger_connections` | The Page, one row (FR-25) | `page_id`, `page_name`, `token_reference`, `is_enabled`, one boolean per answer and handover rule, `answer_schedule`, `first_message` | — |
| `messenger.messenger_conversations` | Who handled it, no text (FR-25) | `sender_id`, `first_name`, `topic`, `status`, `last_message_at` | `messenger_connection_id` |

**Visits have no table.** A check-in or check-out is an `audit_events` row with the action
`visit.request`, `visit.check_in`, `visit.leave_request`, `visit.check_out`, `visit.close` or
`visit.undo`. `changes` holds `visit_id`, `email`, `contact_number` when given, `method`,
`consented_at`, and `payment_id` for a day pass. Where a person is now is the last event of their last `visit_id`.

**Not kept:** shifts and cash counts. Totals per person come from `payments.received_by_user_id`.

## Open for change

The suggested tables are a starting point, not a contract. Change them through a revision
and update this file in the same change. The naming, normalization
and index rules, the audit columns, `audit_events` and the identity tables are
not open for change.
