This is a [Next.js](https://nextjs.org) project bootstrapped with [`create-next-app`](https://nextjs.org/docs/app/api-reference/cli/create-next-app).

## Ports

| Service | Port | Run it |
|---------|------|--------|
| Web | [3741](http://localhost:3741) | In `web/`: `npm run dev -- --port 3741` |
| API | [4816](http://localhost:4816/docs) | In `api/`: `poetry run uvicorn app.main:app --reload --port 4816 --timeout-graceful-shutdown 3` |
| Database | 2123 | `docker compose up -d`, with `POSTGRES_PORT=2123` in `.env` |

## Getting Started

First, run the development server in `web/`:

```bash
npm run dev -- --port 3741
```

Open [http://localhost:3741](http://localhost:3741) with your browser to see the result.

You can start editing the page by modifying `app/page.tsx`. The page auto-updates as you edit the file.

This project uses [`next/font`](https://nextjs.org/docs/app/building-your-application/optimizing/fonts) to automatically optimize and load [Geist](https://vercel.com/font), a new font family for Vercel.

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
4. Start the API, as in [Ports](#ports)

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

## Learn More

To learn more about Next.js, take a look at the following resources:

- [Next.js Documentation](https://nextjs.org/docs) - learn about Next.js features and API.
- [Learn Next.js](https://nextjs.org/learn) - an interactive Next.js tutorial.

You can check out [the Next.js GitHub repository](https://github.com/vercel/next.js) - your feedback and contributions are welcome!

## Deploy on Vercel

The easiest way to deploy your Next.js app is to use the [Vercel Platform](https://vercel.com/new?utm_medium=default-template&filter=next.js&utm_source=create-next-app&utm_campaign=create-next-app-readme) from the creators of Next.js.

Check out our [Next.js deployment documentation](https://nextjs.org/docs/app/building-your-application/deploying) for more details.
