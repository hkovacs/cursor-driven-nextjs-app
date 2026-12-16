# Task Manager

[![CI](https://github.com/hkovacs/cursor-driven-nextjs-app/actions/workflows/ci.yml/badge.svg)](https://github.com/hkovacs/cursor-driven-nextjs-app/actions/workflows/ci.yml)
[![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Next.js](https://img.shields.io/badge/Next.js-15.5-black?logo=nextdotjs)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19.2-149ECA?logo=react&logoColor=white)](https://react.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4.3-38BDF8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Playwright](https://img.shields.io/badge/Playwright-1.66-2EAD33?logo=playwright&logoColor=white)](https://playwright.dev/)

Task Manager is a portfolio task app built with Next.js 15. The interface, REST route, and test suite were produced with [Cursor](https://cursor.com), an AI coding assistant. The running application does not call a language model. Tasks on the demo board stay in the browser. Tasks created through the API stay in the server process until it restarts.

The deployed site is <a href="https://cursor-driven-nextjs-app.vercel.app/" target="_blank" rel="noopener noreferrer">https://cursor-driven-nextjs-app.vercel.app/</a>.

## Features

The AI assistant was used to design the component boundaries, implement the UI and API, and write the Playwright coverage. The product behavior below is what the app actually does.

- Add, complete, and delete tasks on the demo board, with confirmation before a delete or a clear.
- Validate the form as you type. Title is required and at most 100 characters. Description is optional and at most 500 characters.
- Pick a priority (`low`, `medium`, or `high`) and an optional due date. Open tasks past their due date are marked overdue.
- Sort by the order tasks were added, or by priority from high to low.
- Filter by status and priority together.
- Persist the demo list in `localStorage` and restore it on the next visit.
- Show loading, empty, and error states, plus toasts for success and failure.
- List and create tasks through `GET` and `POST /api/tasks`, with shared error bodies validated by Zod.

Planned and not implemented: `PUT` and `DELETE` for a single task. Other methods on `/api/tasks` respond with `405`.

## Tech stack

| Piece | Version |
| --- | --- |
| Next.js | 15.5.29 |
| React / React DOM | 19.2.9 |
| TypeScript | 5.9.3 |
| Tailwind CSS | 4.3.5 |
| React Hook Form | 7.93.0 |
| Zod | 4.6.7 |
| Playwright | 1.66.0 |
| ESLint | 9.39.5 |
| Prettier | 3.10.2 |

The App Router is used with `reactStrictMode` and `typedRoutes`. Styling is Tailwind CSS 4, configured in `app/globals.css`. The dev server runs on Turbopack.

## Installation

Requirements: Node.js 22 and npm.

```bash
git clone git@github.com:hkovacs/cursor-driven-nextjs-app.git
cd cursor-driven-nextjs-app
npm install
npx playwright install chromium
npm run dev
```

Open <a href="http://localhost:3000" target="_blank" rel="noopener noreferrer">http://localhost:3000</a>.

| Path | What it is |
| --- | --- |
| `/` | Home |
| `/demo` | Task board stored in this browser |
| `/api-test` | Form for trying the API |
| `/api/tasks` | JSON API |

On Ubuntu, prefix npm and npx with `env -u npm_config_devdir` if you see an unknown `devdir` config warning.

### Scripts

| Command | Purpose |
| --- | --- |
| `npm run dev` | Start the Next.js dev server |
| `npm run build` | Production build |
| `npm run start` | Serve the production build |
| `npm run lint` | ESLint |
| `npm run format` | Prettier write |
| `npm run test:api` | Playwright API tests |
| `npm run test:browser` | Playwright browser tests |
| `npm run test:all` | Both Playwright projects |

Playwright reuses a dev server that is already listening on port 3000. Otherwise it starts one. Browser tests need the Chromium binary from `npx playwright install chromium`.

## Environment variables

The running app does not read environment variables. Nothing is required for `npm run dev` or for the Vercel build. The deploy workflow uses three GitHub Actions secrets, listed under Deployment.

Tests optionally read `.env.test`. Copy the sample and change the origin if the app is not on port 3000:

```bash
cp env.test.example .env.test
```

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `PLAYWRIGHT_BASE_URL` | No | `http://localhost:3000` | Origin used by Playwright |

`.env.test` is gitignored. Values already set in the shell are left as they are.

## API

Base URL locally: `http://localhost:3000`.

Dates in responses are ISO 8601 strings. `dueDate` in a create body is a calendar date, `yyyy-mm-dd`. The server assigns `id`, `createdAt`, and `updatedAt`. New tasks start with `completed: false`. The list is in memory for the life of that server process. A new deployment or restart starts again from the sample tasks. Duplicate titles are allowed. Each create gets its own id.

### GET `/api/tasks`

Returns a JSON array. Optional query parameters combine with AND.

| Parameter | Values |
| --- | --- |
| `status` | `pending` or `completed` |
| `priority` | `low`, `medium`, or `high` |
| `search` | Case-insensitive match on title and description |

```bash
curl "http://localhost:3000/api/tasks?status=pending&priority=high&search=launch"
```

`200` response:

```json
[
  {
    "id": "11111111-1111-4111-8111-111111111111",
    "title": "Draft the launch notes",
    "description": "Cover priority colors, completion, and the empty state.",
    "completed": false,
    "priority": "high",
    "createdAt": "2026-12-01T09:00:00.000Z",
    "updatedAt": "2026-12-01T09:00:00.000Z",
    "category": "work"
  }
]
```

A search that matches nothing is still `200` with `[]`.

### POST `/api/tasks`

```bash
curl -X POST http://localhost:3000/api/tasks \
  -H "Content-Type: application/json" \
  -d '{"title":"Ship the notes","description":"Check the demo","priority":"high","dueDate":"2026-12-20"}'
```

`201` response:

```json
{
  "id": "8b1c0e2a-1d4f-4a6b-9c3d-0e5f6a7b8c9d",
  "title": "Ship the notes",
  "description": "Check the demo",
  "dueDate": "2026-12-19T22:00:00.000Z",
  "completed": false,
  "priority": "high",
  "createdAt": "2026-12-16T10:00:00.000Z",
  "updatedAt": "2026-12-16T10:00:00.000Z"
}
```

`dueDate` in the response is that calendar date at local midnight, serialized in UTC. The sample above is what a server in UTC+2 returns for `2026-12-20`. Title and description are trimmed. A blank description is omitted.

| Field | Rule |
| --- | --- |
| `title` | Required string, 1–100 characters after trim |
| `description` | Optional string, at most 500 characters |
| `priority` | `low`, `medium`, or `high` |
| `dueDate` | Optional `yyyy-mm-dd` calendar date |

### Errors

Failed requests use one body:

```json
{
  "error": {
    "code": "VALIDATION_ERROR",
    "message": "Request validation failed.",
    "details": [
      { "field": "title", "message": "Title is required." }
    ]
  }
}
```

| Status | When |
| --- | --- |
| `400` | Invalid query, invalid JSON, or a body that fails validation |
| `405` | Method other than `GET` or `POST` |
| `500` | Unexpected failure while listing or creating |

`code` is `VALIDATION_ERROR` or `INTERNAL_ERROR`.

## Deployment

The Vercel demo site is <a href="https://cursor-driven-nextjs-app.vercel.app/" target="_blank" rel="noopener noreferrer">https://cursor-driven-nextjs-app.vercel.app/</a>.

Production follows the GitHub default branch, which is `master`. The workflow also deploys `main` if the branch is renamed. Pull requests from this repository get a preview deployment. Playwright, lint, and the TypeScript check run first; the deploy job starts only after that job succeeds.

`vercel.json` selects the Next.js framework, installs with `npm ci`, and builds with `npm run build`. `package.json` asks Vercel for Node.js 22, the same version used in GitHub Actions. Production uses `next build`. Turbopack stays on the local `dev` script.

### One-time project setup

1. From this directory, while logged in to the Vercel CLI, link a project:

   ```bash
   vercel link
   ```

2. Open `.vercel/project.json` and copy `orgId` and `projectId`. That file is gitignored.
3. In GitHub, open **Settings → Secrets and variables → Actions** and add:

   | Secret | Value |
   | --- | --- |
   | `VERCEL_TOKEN` | A token from [Vercel account tokens](https://vercel.com/account/tokens) |
   | `VERCEL_ORG_ID` | `orgId` from `.vercel/project.json` |
   | `VERCEL_PROJECT_ID` | `projectId` from `.vercel/project.json` |

4. In the Vercel project, set **Settings → Git → Production Branch** to `master`.
5. Set **Ignored Build Step** to `exit 0`. Vercel will then skip its own Git-triggered build. GitHub Actions is what deploys, and it waits for the tests. Without this, a push would start a Vercel build before Playwright finishes.

Pushing to `master` runs `.github/workflows/ci.yml`, then `vercel deploy --prebuilt --prod`. Opening a pull request runs the same tests, then a preview deploy.

### Custom domain

1. In the Vercel project, open **Settings → Domains** and add the domain.
2. At the DNS host, create the records Vercel shows. An apex domain uses the A record Vercel lists. A subdomain such as `www` uses a CNAME to `cname.vercel-dns.com`.
3. Wait until Vercel reports the domain as valid. Vercel requests the certificate automatically.
4. Choose the primary domain. Vercel can redirect the other name, such as `www`, to it.

No application code changes for the domain. Preview deployments keep their `*.vercel.app` URLs.

### Verify a deployment

1. Confirm the **test** job is green, then the **deploy** job.
2. Open the URL printed by `vercel deploy`.
3. Load `/` and `/demo`. The demo board stores tasks in the browser.
4. `POST /api/tasks` with a valid body returns `201`. `GET /api/tasks` includes that task.
5. The API response includes `Cache-Control: no-store`.
6. On a pull request, confirm the deploy URL is a preview and the production URL is unchanged.

### Next.js 15 on Vercel

`/`, `/demo`, and `/api-test` are prerendered. Their JavaScript is hashed and cached by Vercel as immutable `/_next/static` files. The task API is `force-dynamic`, and `vercel.json` sends `no-store` for `/api/*`. Next.js 15 does not cache `fetch` by default; this API does not use `fetch`. It reads an in-memory array, so each serverless instance has its own list and a new instance starts again from the sample tasks. Preview and production do not share that list.

Keep the App Router on the Node runtime. Do not set `output: "export"`; that build cannot serve `GET` and `POST /api/tasks`.

The demo board still saves tasks in each visitor's browser. Replace `lib/tasks.ts` with a database before treating the API as production storage.

## Project layout

```text
app/                 routes, layout, and /api/tasks
components/          task UI, nav, toasts, dialogs
lib/                 dates, localStorage, in-memory tasks, API errors
types/               Task and API error types
tests/api/           Playwright API tests
tests/e2e/           Playwright browser tests
tests/support/       shared fixtures and helpers
```

## Contributing

1. Fork the repository and create a branch from `master`.
2. Install dependencies and the Playwright browser: `npm install` and `npx playwright install chromium`.
3. Make the change. Match the existing TypeScript and Tailwind style.
4. Run `npm run lint` and `npm run test:all`.
5. Open a pull request against `master` and describe the behavior you changed.

The API store is shared by the dev server, so API tests use unique titles instead of deleting data. There is no delete route yet.

## License

[Apache License 2.0](LICENSE).
