# Activity 2: Backend development

## Actual prompt used

> “Act as a Senior Node.js Backend Engineer. Implement the complete DevDesk
> backend using the existing project architecture.”

The request specified a Mongoose issue model, Zod schemas, CRUD and dashboard
REST endpoints, structured errors, ObjectId validation, pagination, and
Jest/Supertest tests using an isolated database. It explicitly prohibited
using production data or implementing the frontend in this phase.

## Code0 suggestions recorded

The recorded implementation decisions were to keep routes, controllers,
schemas, models, middleware, environment configuration, and database connection
responsibilities separate; validate writes and query parameters with Zod; and
use `mongodb-memory-server` for API integration tests. MongoDB connection is
awaited before the Express app begins listening. These are summaries of the
implemented design, not verbatim assistant quotations.

## Files created or modified

- Root workspace manifests: `package.json`, `package-lock.json`.
- Server configuration and startup: `server/package.json`,
  `server/.env.example`, `server/src/config/`, `server/src/app.js`,
  `server/src/index.js`.
- API implementation: `server/src/controllers/issues.js`,
  `server/src/models/Issue.js`, `server/src/routes/`,
  `server/src/schemas/issueSchemas.js`, `server/src/middleware/`.
- Automated tests: `server/tests/` and the server Jest configuration.
- Repository setup documentation and ignore rules: `README.md`,
  `.gitignore`.

The available conversation record does not preserve the create-versus-modify
classification for each listed path.

## What I independently reviewed

The user asked to review changes and run commands, but the available history
does not establish that an independent human code review was completed.

## What I manually verified

The recorded backend test run used an in-memory MongoDB rather than Atlas. A
later historical verification reported server startup and
`GET /api/health` returning `{"status":"ok","database":"connected"}` at that
time. This is not a claim about the current local MongoDB or Atlas connection.
No independent user-performed workflow verification is recorded.

## Actual outcome

The backend issue API, dashboard aggregation, request validation, readiness
endpoint, and centralized error handling were implemented. At the end of the
backend API phase, the reported automated result was 2 suites and 12 tests
passing. Later QA added more coverage; see
[Testing](05-testing.md) for the latest recorded run.

