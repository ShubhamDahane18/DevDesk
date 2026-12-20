# Activity 4: Debugging

## Actual prompt used

> “Act as a Senior Full-Stack Engineer, QA Engineer and Code Reviewer.
> Perform a complete quality assurance review of DevDesk.”

The request asked to reproduce actual problems, fix confirmed issues directly,
preserve working modules, add high-value tests, and report checks without
fabricating results.

## Code0 suggestions recorded

The QA review led to focused corrections:

- Dashboard “recent issues” now sort by `createdAt`, not `updatedAt`, with a
  regression test.
- The unused MongoDB title text index was removed; current title search uses
  escaped case-insensitive regex.
- Dashboard, issue-list, issue-detail, and edit-form loads pass AbortSignals
  and cancel stale requests.
- Status/priority/category choices are shared from
  `client/src/features/issues/issueOptions.js`.
- API error-detail parsing tolerates malformed detail payloads.
- CORS and Helmet behavior have integration assertions.
- README project structure and “recent issues” documentation were corrected.
- Error retry handlers were wrapped so the button click event is not mistaken
  for an Axios AbortSignal.

The QA plan initially suspected a server environment path mismatch. Inspection
showed the existing relative path already resolved to `server/.env`; the
implementation retained that path and added a repository-root compatibility
fallback loaded afterward. This record does not claim the original primary
path was broken.

## Files created or modified

- Backend: `server/src/config/env.js`,
  `server/src/controllers/issues.js`, `server/src/models/Issue.js`,
  `server/tests/foundation.test.mjs`, `server/tests/issues.test.mjs`.
- Frontend: `client/src/features/dashboard/DashboardPage.jsx`,
  `client/src/features/issues/IssueDetailsPage.jsx`,
  `client/src/features/issues/IssueForm.jsx`,
  `client/src/features/issues/IssueFormPage.jsx`,
  `client/src/features/issues/IssuesPage.jsx`,
  `client/src/features/issues/issuesApi.js`,
  `client/src/features/issues/issueOptions.js`,
  `client/src/services/api.js`.
- Documentation: `README.md`.

## What I independently reviewed

The user requested to review the fixes. No independent human review outcome is
recorded in the available conversation.

## What I manually verified

No browser-driven manual workflow was run. The fixes were checked with backend
integration tests and a frontend production build. These checks do not prove
live Atlas persistence or visual behavior across actual devices.

## Actual outcome

The final recorded QA checks passed: 2 Jest suites with 15 tests, and a Vite
production build that transformed 2,084 modules. See
[Testing](05-testing.md) for test scope and limitations.

