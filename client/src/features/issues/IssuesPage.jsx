import { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { ChevronLeft, ChevronRight, Plus, Search, SlidersHorizontal } from "lucide-react";
import EmptyState from "../../components/EmptyState.jsx";
import { ErrorState, LoadingState } from "../../components/Feedback.jsx";
import IssueTable from "../../components/IssueTable.jsx";
import { listIssues } from "./issuesApi.js";
import {
  categoryOptions,
  priorityOptions,
  statusOptions,
} from "./issueOptions.js";
import { getErrorMessage } from "../../services/api.js";

const filtersList = [
  { name: "status", label: "Status", allLabel: "All statuses", options: statusOptions },
  { name: "priority", label: "Priority", allLabel: "All priorities", options: priorityOptions },
  { name: "category", label: "Category", allLabel: "All categories", options: categoryOptions },
];

export default function IssuesPage() {
  const [filters, setFilters] = useState({
    search: "",
    status: "",
    priority: "",
    category: "",
  });
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const loadIssues = useCallback(async (signal) => {
    setLoading(true);
    setError("");
    try {
      const params = {
        page,
        limit: pageSize,
        ...Object.fromEntries(
          Object.entries(filters).filter(([, value]) => value.trim()),
        ),
      };
      const data = await listIssues(params, { signal });
      if (!signal?.aborted) setResult(data);
    } catch (requestError) {
      if (!signal?.aborted) setError(getErrorMessage(requestError));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [filters, page, pageSize]);

  useEffect(() => {
    const controller = new AbortController();
    const timer = window.setTimeout(
      () => loadIssues(controller.signal),
      filters.search ? 250 : 0,
    );

    return () => {
      controller.abort();
      window.clearTimeout(timer);
    };
  }, [filters.search, filters.status, filters.priority, filters.category, loadIssues]);

  function updateFilter(event) {
    const { name, value } = event.target;
    setFilters((current) => ({ ...current, [name]: value }));
    setPage(1);
  }

  function updatePageSize(event) {
    setPageSize(Number(event.target.value));
    setPage(1);
  }

  const issues = result?.issues || [];
  const pagination = result?.pagination;

  return (
    <div className="space-y-6">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-600">Issue workspace</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">All issues</h1>
          <p className="mt-1 text-sm text-slate-500">Search, filter, and manage your team's work.</p>
        </div>
        <Link
          to="/issues/new"
          className="inline-flex min-h-10 items-center justify-center gap-2 rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          <Plus aria-hidden="true" size={17} /> New issue
        </Link>
      </div>

      <section aria-label="Issue search and filters" className="rounded-xl border border-slate-200 bg-white p-4 shadow-sm">
        <div className="mb-3 flex items-center gap-2 text-xs font-semibold uppercase tracking-wide text-slate-500">
          <SlidersHorizontal aria-hidden="true" size={14} />
          Search and filters
        </div>
        <div className="grid gap-3 lg:grid-cols-[minmax(220px,1fr)_repeat(3,minmax(145px,180px))]">
          <label className="relative block">
            <span className="sr-only">Search issue titles</span>
            <Search aria-hidden="true" size={17} className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input
              name="search"
              value={filters.search}
              onChange={updateFilter}
              placeholder="Search issue titles..."
              className="min-h-10 w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition placeholder:text-slate-400 focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          {filtersList.map(({ name, label, allLabel, options }) => (
            <label key={name}>
              <span className="sr-only">Filter by {label.toLowerCase()}</span>
              <select
                name={name}
                value={filters[name]}
                onChange={updateFilter}
                className="min-h-10 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
              >
                <option value="">{allLabel}</option>
                {options.map((option) => <option key={option} value={option}>{option}</option>)}
              </select>
            </label>
          ))}
        </div>
      </section>

      {error && <ErrorState message={error} onRetry={() => loadIssues()} />}

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-2 border-b border-slate-100 px-5 py-3.5 sm:flex-row sm:items-center">
          <p className="text-sm text-slate-600">
            {pagination ? (
              <>
                <span className="font-semibold text-slate-900">{pagination.total}</span>
                {" "}{pagination.total === 1 ? "issue" : "issues"} found
              </>
            ) : "Issues"}
          </p>
          <label className="flex items-center gap-2 text-xs text-slate-500">
            Rows per page
            <select
              aria-label="Rows per page"
              value={pageSize}
              onChange={updatePageSize}
              className="min-h-9 rounded-md border border-slate-200 bg-white px-2 text-sm text-slate-700 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              {[10, 20, 50].map((size) => <option key={size} value={size}>{size}</option>)}
            </select>
          </label>
        </div>

        {loading && !result ? (
          <LoadingState label="Loading issues..." />
        ) : loading ? (
          <div className="px-5 py-8 text-center text-sm text-slate-500" role="status">Updating issues...</div>
        ) : issues.length ? (
          <IssueTable issues={issues} />
        ) : (
          <EmptyState
            title={pagination?.total ? "No issues on this page" : "No issues match your filters"}
            description={
              pagination?.total
                ? "Go back a page or adjust your page size."
                : "Try changing the search or filters, or create a new issue."
            }
            action={!pagination?.total && (
              <Link to="/issues/new" className="inline-flex min-h-10 items-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700">
                Create issue
              </Link>
            )}
          />
        )}

        {pagination && pagination.totalPages > 0 && (
          <div className="flex flex-col justify-between gap-3 border-t border-slate-100 px-4 py-3 sm:flex-row sm:items-center sm:px-5">
            <p className="text-xs text-slate-500">
              Page <span className="font-semibold text-slate-700">{pagination.page}</span> of{" "}
              <span className="font-semibold text-slate-700">{pagination.totalPages}</span>
            </p>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() => setPage((current) => Math.max(1, current - 1))}
                disabled={page <= 1 || loading}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                <ChevronLeft aria-hidden="true" size={16} /> Previous
              </button>
              <button
                type="button"
                onClick={() => setPage((current) => Math.min(pagination.totalPages, current + 1))}
                disabled={page >= pagination.totalPages || loading}
                className="inline-flex min-h-9 items-center gap-1 rounded-lg border border-slate-200 px-3 text-sm font-medium text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50"
              >
                Next <ChevronRight aria-hidden="true" size={16} />
              </button>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
