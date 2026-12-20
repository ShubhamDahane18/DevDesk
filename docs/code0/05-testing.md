# Activity 5: Testing

## Actual prompt used

> “Use Jest and Supertest. Test: Successful issue creation, missing required
> fields, invalid enum values, fetch all issues, fetch individual issue,
> update issue, update status, delete issue, invalid ObjectId, nonexistent
> issue, search and filters, pagination, dashboard statistics.”

The request also required an isolated test database, execution of tests, and
reporting only results that were actually observed.

## Code0 suggestions recorded

The tests exercise the API through Supertest against a temporary
`mongodb-memory-server` instance rather than a configured application
database. QA coverage also checks health readiness, malformed JSON, centralized
errors, rate-limit headers, configured CORS, Helmet headers, and creation-time
ordering of dashboard recent issues. No frontend or browser test framework was
added.

## Files created or modified

- `server/tests/issues.test.mjs`
- `server/tests/foundation.test.mjs`
- `server/tests/setup.cjs`
- `server/src/` API modules exercised by the integration tests
- `package.json` and `server/package.json` test scripts

The available conversation record does not preserve the create-versus-modify
classification for each listed path.

## What I independently reviewed

The user requested actual test results. No separate human review of test code
is recorded.

## What I manually verified

The checks were executed by the agent, not manually by the user. The latest
recorded test/build result is:

- `npm test`: 2 suites passed, 15 tests passed, 0 snapshots.
- `npm run build`: Vite production build succeeded; 2,084 modules transformed.

The tests use an isolated in-memory database and do not verify a live Atlas
connection. Browser workflows were not run.

## Actual outcome

The backend automated suite and frontend production build passed. No test
result is claimed for a fresh dependency installation, a live database, or
manual browser use.

