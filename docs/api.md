# DevDesk REST API

The API is served under `/api`. In local development, the Vite server proxies
`http://localhost:5173/api` to `http://localhost:5000/api`.

All request and response bodies use JSON unless noted. Issue and dashboard
endpoints require the shared server-configured access password; no individual
accounts or per-user authorization are implemented. Examples below show
contract shapes and are illustrative, not live production data.

## Endpoints

| Method | Path | Success | Description |
| --- | --- | --- | --- |
| `GET` | `/api/health` | `200` | API and MongoDB readiness |
| `POST` | `/api/auth/verify` | `200` | Verify the shared access password |
| `GET` | `/api/dashboard/stats` | `200` | Dashboard issue totals and recent-created issues |
| `GET` | `/api/issues` | `200` | Search, filter, and paginate issues |
| `POST` | `/api/issues` | `201` | Create an issue |
| `GET` | `/api/issues/:id` | `200` | Fetch an issue |
| `PUT` | `/api/issues/:id` | `200` | Replace all editable issue fields |
| `PATCH` | `/api/issues/:id` | `200` | Partially update one or more issue fields |
| `PATCH` | `/api/issues/:id/status` | `200` | Update only the issue status |
| `DELETE` | `/api/issues/:id` | `204` | Delete an issue; response has no body |

## Access control

Set `ACCESS_PASSWORD` on the server to a random value of at least 32
characters, without whitespace. Send it as a bearer credential on
`POST /api/auth/verify` and every dashboard or issue request:

```http
Authorization: Bearer <ACCESS_PASSWORD>
```

Successful verification returns `{ "authenticated": true }`; missing or
incorrect credentials return `401`. The browser keeps the password in memory
only, so it must be entered again after a reload. `GET /api/health` remains
public for readiness checks. All authorized visitors share the same issue
workspace and permissions; there are no individual accounts or ownership
boundaries.

## Issue representation

```json
{
  "_id": "MongoDB ObjectId",
  "title": "Login form rejects valid credentials",
  "description": "Steps and expected behavior...",
  "status": "Open",
  "priority": "Medium",
  "category": "Frontend",
  "createdAt": "ISO-8601 timestamp",
  "updatedAt": "ISO-8601 timestamp"
}
```

`title` is required, trimmed, and limited to 120 characters. `description` is
required, trimmed, and limited to 2,000 characters. The allowed status values
are `Open`, `In Progress`, and `Resolved`; priorities are `Low`, `Medium`,
`High`, and `Critical`; categories are `Frontend`, `Backend`, `Database`,
`DevOps`, and `Other`.

For `POST`, omitted status, priority, and category default to `Open`, `Medium`,
and `Other`. A `PUT` replacement requires title, description, status, priority,
and category. A `PATCH` must contain at least one editable field. Unknown write
fields are rejected.

### Create issue

```http
POST /api/issues
Content-Type: application/json
```

```json
{
  "title": "Login form rejects valid credentials",
  "description": "Submit a valid account; the form displays an error.",
  "priority": "High",
  "category": "Frontend"
}
```

The response is `{ "issue": { ... } }` with HTTP `201`.

## List, search, filters, and pagination

`GET /api/issues` accepts these query parameters:

| Parameter | Type | Constraints |
| --- | --- | --- |
| `search` | String | Optional; maximum 120 characters; case-insensitive title substring |
| `status` | String | Optional allowed status |
| `priority` | String | Optional allowed priority |
| `category` | String | Optional allowed category |
| `page` | Integer | Optional; minimum 1; defaults to `1` |
| `limit` | Integer | Optional; range 1–100; defaults to `10` |

Example:

```http
GET /api/issues?search=login&status=Open&priority=High&page=1&limit=10
```

The response contains the selected issues and pagination metadata:

```json
{
  "issues": [],
  "pagination": {
    "page": 1,
    "limit": 10,
    "total": 0,
    "totalPages": 0
  }
}
```

Issues in list results are ordered by `updatedAt` descending. Search is applied
to the title using an escaped regular expression; search text is not treated as
a regular-expression expression.

Repeated `POST` requests are not deduplicated; each valid request creates a
separate issue. Updates use last-write-wins behavior when multiple clients edit
the same issue concurrently.

## Read and update

`GET /api/issues/:id` returns `{ "issue": { ... } }`.

`PUT /api/issues/:id` accepts all editable fields and replaces their values.
`PATCH /api/issues/:id` accepts a non-empty subset of editable fields.
`PATCH /api/issues/:id/status` accepts only:

```json
{ "status": "Resolved" }
```

Each successful update returns `{ "issue": { ...updated issue... } }`.

## Dashboard statistics

`GET /api/dashboard/stats` returns totals grouped by status, priority, and
category, together with at most five issues ordered by `createdAt` descending:

```json
{
  "total": 0,
  "byStatus": {},
  "byPriority": {},
  "byCategory": {},
  "recentIssues": []
}
```

Group maps include the values present in the database; a group with no
documents may be absent from the response. The client treats missing counts as
zero.

## Health

`GET /api/health` returns HTTP `200` when Mongoose is connected:

```json
{ "status": "ok", "database": "connected" }
```

When the database is disconnected, it returns HTTP `503`:

```json
{ "status": "unavailable", "database": "disconnected" }
```

## Errors and limits

Authentication failures return `401`. Validation errors return `400` with a top-level `error` and field-level
`details`. Invalid ObjectIds return `400`; missing issues return `404`.
Malformed JSON returns `400`, oversized request bodies return `413`, and
unexpected server errors return a generic `500` message without a stack trace.
The API rate limiter allows up to 100 requests per 15-minute window per client
IP and returns `429` after the limit is reached.

