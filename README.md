# Gym Management System

[![CI](https://github.com/hell0-fri3nd/gym-management-systems/actions/workflows/ci.yml/badge.svg)](https://github.com/hell0-fri3nd/gym-management-systems/actions/workflows/ci.yml)

A web application for one gym to manage its members, memberships, payments and attendance in one place.
Staff see whose membership is due and renew it at the desk, and people check in by scanning the
gym's QR code with their phone.

![Staff dashboard with today's check-ins, memberships due for renewal, peak hours and payments](docs/ui-ux/Dashboard/Staff%20dashboard,%20light,%20desktop%201280.png)

## Contents

- [Gym Management System](#gym-management-system)
  - [Contents](#contents)
  - [Features](#features)
  - [Screenshots](#screenshots)
  - [Tech stack](#tech-stack)
  - [Getting started](#getting-started)
    - [You need](#you-need)
    - [1. Get the code](#1-get-the-code)
    - [2. Fill in `.env`](#2-fill-in-env)
    - [3. Start the database](#3-start-the-database)
    - [4. Start the API](#4-start-the-api)
    - [5. Start the web app](#5-start-the-web-app)
    - [Run with Docker](#run-with-docker)
    - [Default Admin](#default-admin)
    - [Sample accounts](#sample-accounts)
    - [Reset the database with sample data](#reset-the-database-with-sample-data)
    - [Add demo data to a hosted database](#add-demo-data-to-a-hosted-database)
  - [Project structure](#project-structure)
  - [Lint](#lint)
  - [Tests](#tests)
    - [Test results](#test-results)
  - [CI](#ci)
  - [Known limitations](#known-limitations)
  - [Documentation](#documentation)
  - [Contributing](#contributing)

## Features

- **Members and memberships:** register, find and renew members, and see who is expiring or expired
- **Payments:** record cash and GCash at the desk, with daily totals per staff member
- **Attendance:** check in and out by QR code or by name, with a waiting list for unpaid visits
- **Peak hours:** how busy the gym is now, and when it is usually busiest
- **Coaching:** coaches set their available times, and members reserve sessions
- **Reports:** sales and attendance with CSV download, and an activity log
- **Calculators:** BMI and TDEE

| Role | What they do |
|------|--------------|
| Admin | Everything Staff do, plus packages and prices, accounts, reports and settings |
| Staff | Register and renew members, record payments, check people in and out |
| Coach | Manage their own schedule, sessions and clients |
| Member | See their membership and visits, and reserve coaching |
| Guest | Check in on the public attendance page, with no account |

## Screenshots

These are the product designs, with sample data. The running app can differ in small details. More
are in [docs/ui-ux/](docs/ui-ux/).

| Admin dashboard | Check-in at the desk |
|:---:|:---:|
| ![Admin dashboard with sales, active members and staff accounts](docs/ui-ux/Dashboard/Admin%20dashboard,%20light,%20desktop%201280.png) | ![Check-in screen with the list of people waiting for staff](docs/ui-ux/Staff/Check-in,%20waiting%20for%20approval.png) |
| **Coach schedule** | **Dark theme** |
| ![Coach's week with booked and open times](docs/ui-ux/Coach/Schedule,%20week.png) | ![Staff dashboard in the dark theme](docs/ui-ux/Dashboard/Staff%20dashboard,%20dark,%20desktop%201280.png) |

<details>
<summary>On a phone</summary>

| Reserve coaching | Visits | Sign in |
|:---:|:---:|:---:|
| <img src="docs/ui-ux/Member/Coaching,%20book%20a%20session,%20mobile%20390.png" alt="Member choosing a coach, day and time" width="240"> | <img src="docs/ui-ux/Member/Attendance,%20my%20visits,%20mobile%20390.png" alt="Member's list of visits" width="240"> | <img src="docs/ui-ux/Login/Login,%20light,%20mobile%20390.png" alt="Sign-in page" width="240"> |

</details>

## Tech stack

| Part | Built with |
|------|------------|
| Web | Next.js 16, React 19, TypeScript, Tailwind CSS 4, shadcn/ui |
| API | Python, FastAPI, SQLAlchemy, Alembic, Pydantic |
| Database | PostgreSQL 18 |
| Tests and CI | Playwright, GitHub Actions |

```
browser ─▶ web/ (Next.js) ─▶ api/ (FastAPI) ─▶ PostgreSQL
           httpOnly cookies   issues and checks
           hold the tokens    the tokens
```

## Getting started

### You need

- [Docker](https://docs.docker.com/get-started/get-docker/), for the database
- [Python](https://www.python.org/downloads/) 3.12 or later and [Poetry](https://python-poetry.org/docs/#installation) 2. CI uses Python 3.13
- [Node.js](https://nodejs.org/) 20.9 or later, with npm. CI uses Node.js 24

### 1. Get the code

```bash
git clone https://github.com/hell0-fri3nd/gym-management-systems.git
cd gym-management-systems
```

### 2. Fill in `.env`

Copy [.env.example](.env.example) to `.env`. The database, the API and the web app all read this
one file.

```bash
cp .env.example .env
```

| Variable | Value for local development |
|----------|-----------------------------|
| `POSTGRES_USER`, `POSTGRES_PASSWORD`, `POSTGRES_DB` | Your choice |
| `POSTGRES_PORT` | `2123` |
| `ENVIRONMENT` | `development` |
| `JWT_ISSUER`, `JWT_AUDIENCE` | Any name, such as `gym-management-api` and `gym-management-web` |
| `JWT_SECRET`, `PASSWORD_LINK_SECRET` | A different one for each, from `openssl rand -hex 32` |
| `ADMIN_EMAIL`, `ADMIN_PASSWORD` | Your first Admin. The password needs at least 12 characters, in single quotes |
| `WEB_URL` | `http://localhost:3741` |
| `API_URL` | `http://localhost:4816` |

Leave `DATABASE_URL` as it is, unless the database password has special characters: URL-encode them
there. The Facebook values can stay empty.

To run everything in Docker, go to [Run with Docker](#run-with-docker). To change the code, continue
with step 3.

### 3. Start the database

From the root of the repository:

```bash
docker compose up -d db
```

### 4. Start the API

In a new terminal, from the root:

```bash
cd api
poetry install
poetry run alembic upgrade head
poetry run uvicorn app.main:app --reload --port 4816 --timeout-graceful-shutdown 3
```

### 5. Start the web app

In another terminal, from the root:

```bash
cd web
npm install
npm run dev -- --port 3741
```

Open [localhost:3741](http://localhost:3741) and sign in with `ADMIN_EMAIL` and `ADMIN_PASSWORD`. The
first sign-in asks you to set a 6-digit PIN.

| Service | Address |
|---------|---------|
| Web | [localhost:3741](http://localhost:3741) |
| API reference | [localhost:4816/docs](http://localhost:4816/docs), in development only |
| Database | `localhost:2123` |

### Run with Docker

This runs the database, the API and the web app with no Python or Node.js on your computer. Do step 2
first, and stop any API or web app already running, because the ports are the same. From the root:

```bash
docker compose up -d --build
```

The API runs the migrations each time it starts. The addresses are the same as above. The code is copied
into the images, so run the command again after a change.

| To | Command |
|----|---------|
| See the logs | `docker compose logs -f api web` |
| Stop everything, and keep the data | `docker compose down` |

`POSTGRES_PASSWORD` must have no special characters here, such as `@`, `/` or `#`.

### Default Admin

For local development only. `poetry run alembic upgrade head`, in `api/`, creates this account from
`ADMIN_EMAIL` and `ADMIN_PASSWORD` in `.env` when no account has that email.

| Email | Password | PIN |
|-------|----------|-----|
| `lisboamillen@gmail.com` | `@HelloFriend2027` | Set at first sign-in: `123456` |

Use a different password in every other environment.

### Sample accounts

To try the other roles, run this in `api/`. It asks for one password for all four accounts and a PIN
for Staff, and works in development only.

```bash
poetry run python -m app.identity.seed_accounts
```

The defaults for local development are below. Give the command the same `E2E_PASSWORD` and `E2E_PIN` as
in `.env`, so they match the tests and the reset command. Use `123456` too where you set the PIN yourself.

| Role | Email | Password | PIN |
|------|-------|----------|-----|
| Admin | `admin@example.com` | `@HelloFriend2027` | Set at first sign-in |
| Staff | `staff@example.com` | `@HelloFriend2027` | `123456` |
| Coach | `coach@example.com` | `@HelloFriend2027` | Set at first sign-in |
| Member | `member@example.com` | `@HelloFriend2027` | Set at first sign-in |

### Reset the database with sample data

This **deletes everything** in the local database, runs every migration, creates the sample accounts
and adds 14 days of sample data for Staff, Coach and Member. In `api/`:

```bash
poetry run python -m scripts.reset_database
```

It runs only when `ENVIRONMENT` is `development` and the database is on this computer. It **does not ask
before deleting**. The accounts get `E2E_PASSWORD` and `E2E_PIN` from `.env`, so fill those in before
running it. Restart the API after it, then sign in again. In Docker: `docker compose restart api`.

### Add demo data to a hosted database

This **deletes nothing**. It adds the Staff, Coach and Member sample accounts and 14 days of sample data
to the database in `DATABASE_URL`, in any environment. Run the migrations first. In `api/`:

```bash
poetry run python -m scripts.add_demo_data
```

It shows the database and asks before it adds anything, then asks for a password and a Staff PIN. It stops
when the gym already has packages, opening hours, guests or payments. It creates no Admin, and refuses the
password above. Use it for a demo only: no command removes the data.

## Project structure

```
api/       FastAPI: business rules, permissions, tokens and the database
web/       Next.js: the screens, and the only client of the API
context/   What the product is and must do
docs/      Endpoints, database design and screen designs
```

`web/` and `api/` share no code. The API's endpoints are the only contract between them.

## Lint

From the root of the repository, in PowerShell:

```powershell
# API
cd api; poetry run ruff check; poetry run ruff format --check; poetry run vulture

# Web
cd web; npm run lint; npm run lint:unused; npx next typegen; npx tsc --noEmit
```

| Tool | Where | What it finds |
|------|-------|---------------|
| Ruff | `api/` | Mistakes, unused imports and variables, formatting |
| Vulture | `api/` | Unused functions, classes, methods and variables |
| ESLint | `web/` | Mistakes, unused imports and variables |
| Knip | `web/` | Unused files, exports and packages |
| TypeScript | `web/` | Type errors |

`poetry run ruff check --fix; poetry run ruff format` fixes what Ruff can. Vulture and Knip can be
wrong about code a framework calls, so check each result before deleting anything. Their settings
are in `api/pyproject.toml` and `web/knip.json`.

## Tests

The tests use Playwright and need Google Chrome. They save data, so run them only against a local
database.

Before the first run:

1. Fill in `.env`, with `ENVIRONMENT=development`, `E2E_PASSWORD` and `E2E_PIN`
2. Start the database, then in `api/` run `poetry run alembic upgrade head`
3. In `api/`, run `poetry run python -m app.identity.seed_accounts` and give it the same password
   and PIN
4. Start the API, as in [Getting started](#getting-started)

Then, in `web/`:

| Tests | Command |
|-------|---------|
| End-to-end, every role | `npx playwright test` |
| End-to-end, one role | `npx playwright test --project=admin --output test-results/admin` |
| API | `npm run test:api` |

Run the end-to-end tests first on a new database: their setup adds the packages and opening hours.

### Test results

Everything goes in `web/test-results/`, which Git ignores:

| Folder | What it holds |
|--------|---------------|
| `e2e/` | Traces and files of failed end-to-end tests |
| `api/` | Files of failed API tests |
| `report/e2e/` | HTML report of the end-to-end tests |
| `report/api/` | HTML report of the API tests |

Open a report with `npx playwright show-report test-results/report/e2e`. Each run replaces the last
one. For runs at the same time, give each its own `--output` and `PLAYWRIGHT_HTML_OUTPUT_DIR`.

## CI

[.github/workflows/ci.yml](.github/workflows/ci.yml) runs on GitHub's runners for every pull request
and every push to `main`. It can also be started by hand from the Actions tab.

| Job | What it checks |
|-----|----------------|
| API lint | `ruff format --check`, `ruff check`, `vulture` |
| Web lint, types and build | `eslint`, `knip`, `tsc`, `next build` |
| Playwright tests | End-to-end and API tests, on a new PostgreSQL database |

`vulture` and `knip` only report: what they find does not fail the job.

The tests start only when the first two jobs pass. Their results are kept for 7 days as the
`test-results` artifact of the run. No repository secrets are needed: each run creates its own.
Nothing is deployed.

## Known limitations

- Texts, emails and phone alerts are not sent: no provider is chosen yet. This includes set-password
  links and renewal reminders
- The Messenger assistant does not reply on Facebook yet
- Scheduled work, such as closing open visits and sending reminders, has code but nothing runs it

## Documentation

| Document | What it covers |
|----------|----------------|
| [Project overview](context/00-project-overview.md) | Roles, main flow, screens and scope |
| [Product requirements](context/01-product-requirements.md) | Requirements and business rules |
| [API endpoints](docs/api/endpoints.md) | Every endpoint, who may call it, and what does not work yet |
| [Database design](docs/erd/database-design.md) | Tables and how they relate |
| [API context](api/context/) | Architecture, coding rules, API design, schema and security |
| [Web context](web/context/) | Architecture, coding rules and design system |

## Contributing

1. Read [AGENTS.md](AGENTS.md). It lists what to read for each kind of change
2. Create a branch from `main`
3. Run the [lint](#lint) and [test](#tests) commands for what you changed
4. Open a pull request to `main`. CI must pass
