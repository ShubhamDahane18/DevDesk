# DevDesk

DevDesk is a MERN issue-tracking application for recording and managing a
team's software bugs from a single workspace. It combines an issue-management
interface with a dashboard backed by MongoDB data.

> **Assessment project:** This repository documents the features currently
> implemented in the source. It does not claim a public deployment or production
> data. Access is protected by one shared server-configured password, not
> individual user accounts.

## Problem statement

Small engineering teams need a consistent place to report bugs, prioritize
work, track progress, and see the shape of their issue queue. DevDesk provides
CRUD workflows, title search, category/status/priority filters, pagination, and
aggregated dashboard summaries through a React client and an Express REST API.

## Features

- Dashboard with issue totals, status and priority charts, critical count, and
  the five most recently created issues.
- Create, view, edit, delete, and change the status of issues.
- Search titles and filter by status, priority, and category.
- Server-side pagination and input validation.
- Responsive navigation and issue views with loading, empty, and error states.
- API validation, centralized error responses, CORS allow-listing, Helmet,
  request logging in development, and API rate limiting.
- Shared-password access control for issue and dashboard APIs; the password is
  configured on the server and is not saved in browser storage.

The dashboard fetches API data when its page loads; it does not use WebSockets
or background polling. See [Known limitations](#known-limitations).

### Supported issue values

| Field | Values |
| --- | --- |
| Status | `Open`, `In Progress`, `Resolved` |
| Priority | `Low`, `Medium`, `High`, `Critical` |
| Category | `Frontend`, `Backend`, `Database`, `DevOps`, `Other` |

## Technology stack

| Area | Technologies |
| --- | --- |
| Frontend | React, Vite, Tailwind CSS, Axios, React Router, Lucide React, Recharts |
| Backend | Node.js, Express, Mongoose, Zod |
| Database | MongoDB (local MongoDB or MongoDB Atlas) |
| Tests | Jest, Supertest, mongodb-memory-server |
| Workspace | npm workspaces; ES modules in client and server |

## Architecture

```text
Browser (React)
  └── Shared-password gate and Axios API service
       └── Vite /api development proxy
            └── Express middleware (access control, Helmet, CORS, JSON, rate limit)
                 ├── Zod request validation and ObjectId checks
                 ├── Routes and controllers
                 └── Mongoose models
                      └── MongoDB
```

The server loads configuration from `server/.env` first, validates it, connects
to MongoDB, and only then starts listening. The client consumes the JSON API;
dashboard summaries are computed with a MongoDB aggregation pipeline.

## Folder structure

```text
.
├── client/
│   ├── src/
│   │   ├── components/       Shared layout and UI components
│   │   ├── features/
│   │   │   ├── auth/         Shared-password login gate
│   │   │   ├── dashboard/    Dashboard and charts
│   │   │   └── issues/       Issue list, form, details, and API service
│   │   ├── services/         Axios client and toast notifications
│   │   └── App.jsx           Client-side routes
│   └── vite.config.js
├── server/
│   ├── src/
│   │   ├── config/           Environment and database configuration
│   │   ├── controllers/      API handlers and dashboard aggregation
│   │   ├── middleware/       Validation, errors, and rate limiting
│   │   ├── models/           Mongoose schemas
│   │   ├── routes/           Health and issue routes
│   │   └── schemas/          Zod request schemas
│   ├── tests/                Supertest integration tests
│   └── .env.example          Safe local configuration template
├── docs/
│   ├── api.md                REST API reference
│   ├── code0/                Evidence-based development activity records
│   ├── screenshots/          Reserved for real application screenshots
│   └── submission-readiness.md
├── .gitignore
├── package.json              npm workspace scripts
└── package-lock.json
```

## Database schema

Each issue is stored as a MongoDB document with a Mongoose-generated ObjectId.
Mongoose timestamps create and maintain `createdAt` and `updatedAt`.

| Field | Type | Constraints and default |
| --- | --- | --- |
| `title` | String | Required, trimmed, maximum 120 characters |
| `description` | String | Required, trimmed, maximum 2,000 characters |
| `status` | String | `Open`, `In Progress`, or `Resolved`; defaults to `Open` |
| `priority` | String | `Low`, `Medium`, `High`, or `Critical`; defaults to `Medium` |
| `category` | String | `Frontend`, `Backend`, `Database`, `DevOps`, or `Other`; defaults to `Other` |
| `createdAt` | Date | Set by Mongoose timestamps |
| `updatedAt` | Date | Set by Mongoose timestamps |

The model declares indexes for `updatedAt` and for each status/priority/category
combined with `updatedAt`. Title search currently uses an escaped,
case-insensitive regular expression; there is no text-search index.

## REST API

All endpoints are prefixed with `/api`. The full request/response reference,
query parameters, status codes, and examples are in **[API documentation](docs/api.md)**.

| Method | Path | Purpose |
| --- | --- | --- |
| `GET` | `/health` | API and MongoDB readiness (public) |
| `POST` | `/auth/verify` | Verify the shared access password |
| `GET` | `/dashboard/stats` | Total and grouped counts, plus five recently created issues |
| `GET` | `/issues` | Search, filter, and paginate issues |
| `POST` | `/issues` | Create an issue |
| `GET` | `/issues/:id` | Read one issue |
| `PUT` | `/issues/:id` | Replace all editable issue fields |
| `PATCH` | `/issues/:id` | Partially update issue fields |
| `PATCH` | `/issues/:id/status` | Update only the status |
| `DELETE` | `/issues/:id` | Delete an issue |

Issue and dashboard endpoints require `Authorization: Bearer <ACCESS_PASSWORD>`.
The shared password is held in browser memory only and must be re-entered after
a page reload. `/api/health` is public. The API rejects unknown write fields,
validates ObjectIds and enum values, and returns structured validation errors.
It uses standard HTTP status codes, including `201` for creation, `204` for
deletion, `400` for invalid input, `401` for missing/invalid access, `404` for
missing resources, and `503` for an unavailable health check.

## Installation and environment configuration

Requirements: Node.js 20.19.0 or newer, npm, and a reachable MongoDB
instance. A local MongoDB server or MongoDB Atlas can be used.

1. Install dependencies from the repository root:

   ```sh
   npm install
   ```

2. Copy the server template to the ignored local environment file:

   **PowerShell**
   ```powershell
   Copy-Item server\.env.example server\.env
   ```

   **macOS/Linux**
   ```sh
   cp server/.env.example server/.env
   ```

3. Edit `server/.env`. Set `MONGODB_URI` to your local MongoDB URI or Atlas
   connection string, and set `ACCESS_PASSWORD` to a random secret of at least
   32 characters with no whitespace. Generate one with:

   ```sh
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

   For Atlas, configure the database user's permissions and network access in
   Atlas. Never commit or share the real environment file or access password.

The validated server variables are:

| Variable | Required | Default / purpose |
| --- | --- | --- |
| `NODE_ENV` | No | `development`; accepts `development`, `test`, or `production` |
| `PORT` | No | `5000`; server listening port |
| `CLIENT_ORIGIN` | No | `http://localhost:5173`; allowed browser origin |
| `MONGODB_URI` | Yes | MongoDB connection string |
| `ACCESS_PASSWORD` | Yes | Shared access password; minimum 32 characters, no whitespace |

`server/.env` is loaded before the repository-root `.env` compatibility
fallback. Existing process environment variables are not overwritten by
dotenv. Use `server/.env` for normal local configuration. The optional
`VITE_API_URL` client setting can point to a separately hosted API's `/api`
base URL; by default the client uses the Vite `/api` proxy to `localhost:5000`.

## Run the application

### Start both services

From the repository root:

```sh
npm run dev
```

This starts the API and Vite development server together. The client is
available at `http://localhost:5173`; the API listens on port `5000` by
default. The API must be able to connect to MongoDB before it starts accepting
requests.

### Start services separately

Run each command in its own terminal from the repository root:

```sh
npm run dev --workspace server
```

```sh
npm run dev --workspace client
```

The client development server proxies requests under `/api` to
`http://localhost:5000`. If you change the API port, update
`client/vite.config.js`.

## Testing and build

```sh
npm test
npm run build
```

`npm test` runs the server's Jest/Supertest integration suite with a temporary
mongodb-memory-server database. These tests do not use Atlas credentials or
modify a configured application database. `npm run build` creates the
optimized frontend output under `client/dist`.

There is no configured frontend unit-test runner, browser end-to-end suite, or
lint script at this time. The documented latest run is recorded in
[submission readiness](docs/submission-readiness.md); results are not a claim
of live Atlas connectivity or manual browser verification.

## Screenshots

No genuine application screenshots were available in the development record,
so none are included here. The `docs/screenshots/` directory is prepared for
captures from a running, manually checked application. See its
[capture notes](docs/screenshots/README.md); do not substitute mockups or
fabricated output.

## Code0 development experience

The project was developed iteratively with Code0 and user-approved work,
covering planning, backend implementation, frontend integration, debugging,
and testing. The records distinguish retained prompt excerpts and verified
outcomes from manual review that was not recorded. See
[Code0 activity records](docs/code0/README.md).

## Independent Copilot review

GitHub Copilot's subsequent audit and approved improvements are documented
separately from Code0's original implementation history. See the
[Copilot review record](docs/copilot-review.md).

## Known limitations

- The application has one shared issue workspace and a shared access password;
  it has no individual accounts, user roles, ownership, or tenant isolation.
- Authenticated users share the same access password and can manage all issues.
  Rotate the password if it is shared beyond the intended demo audience.
- Repeated create requests are not deduplicated, and concurrent edits use
  last-write-wins behavior.
- Dashboard data is fetched on page load; no live push updates or polling are
  implemented.
- Search is an escaped regex over issue titles and may need a different search
  strategy for a large dataset.
- Automated integration tests use an isolated in-memory MongoDB. A real Atlas
  connection and persistence have not been verified as part of the documented
  test run.
- No browser-driven end-to-end tests, frontend unit tests, or configured lint
  checks are present.
- No deployment target or hosted application URL is provided.

## Future improvements

- Add individual accounts, role-based authorization, and workspace-level data
  isolation if the project grows beyond a controlled shared demo.
- Add browser-driven tests for responsive layouts and user workflows.
- Add an explicit refresh or real-time update strategy for dashboard metrics.
- Evaluate indexed search and query performance with realistic data volumes.
- Add deployment automation, operational monitoring, and documented hosting
  configuration.

## Repository and contribution notes

The project is prepared locally for review; no push, publication, or visibility
change is performed by this documentation. Suggested repository metadata,
commit organization, and a final submission checklist are in
[submission readiness](docs/submission-readiness.md).