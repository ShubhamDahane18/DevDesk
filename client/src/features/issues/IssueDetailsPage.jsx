import { useCallback, useEffect, useState } from "react";
import { ArrowLeft, CalendarDays, Pencil, Trash2 } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../../components/Feedback.jsx";
import { PriorityBadge, StatusBadge } from "../../components/IssueBadges.jsx";
import { getErrorMessage } from "../../services/api.js";
import { deleteIssue, getIssue, updateIssueStatus } from "./issuesApi.js";
import { useToast } from "../../services/toast.jsx";
import { statusOptions } from "./issueOptions.js";

export default function IssueDetailsPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const { notify } = useToast();
  const [issue, setIssue] = useState(null);
  const [error, setError] = useState("");
  const [updatingStatus, setUpdatingStatus] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const loadIssue = useCallback(async (signal) => {
    setError("");
    try {
      const data = await getIssue(id, { signal });
      if (!signal?.aborted) setIssue(data);
    } catch (requestError) {
      if (!signal?.aborted) setError(getErrorMessage(requestError));
    }
  }, [id]);

  useEffect(() => {
    const controller = new AbortController();
    loadIssue(controller.signal);
    return () => controller.abort();
  }, [loadIssue]);

  async function changeStatus(event) {
    const status = event.target.value;
    if (!status || status === issue.status || updatingStatus) return;

    setUpdatingStatus(true);
    setError("");
    try {
      const updatedIssue = await updateIssueStatus(id, status);
      setIssue(updatedIssue);
      notify("Issue status updated.");
    } catch (requestError) {
      const message = getErrorMessage(requestError);
      setError(message);
      notify(message, "error");
    } finally {
      setUpdatingStatus(false);
    }
  }

  async function handleDelete() {
    if (deleting || !window.confirm("Delete this issue? This action cannot be undone.")) return;
    setDeleting(true);
    setError("");
    try {
      await deleteIssue(id);
      notify("Issue deleted.");
      navigate("/issues", { replace: true });
    } catch (requestError) {
      const message = getErrorMessage(requestError);
      setError(message);
      notify(message, "error");
      setDeleting(false);
    }
  }

  if (error && !issue) return <ErrorState message={error} onRetry={() => loadIssue()} />;
  if (!issue) return <LoadingState label="Loading issue details..." />;

  return (
    <div className="mx-auto max-w-4xl space-y-6">
      <Link
        to="/issues"
        className="inline-flex min-h-9 items-center gap-2 rounded px-1 text-sm font-medium text-slate-500 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <ArrowLeft aria-hidden="true" size={16} /> Back to issues
      </Link>
      {error && <ErrorState message={error} />}
      <article className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 p-5 sm:flex-row sm:items-start sm:p-7">
          <div className="min-w-0">
            <div className="flex flex-wrap items-center gap-2">
              <StatusBadge status={issue.status} />
              <PriorityBadge priority={issue.priority} />
              <span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-medium text-slate-600">
                {issue.category}
              </span>
            </div>
            <h1 className="mt-4 break-words text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {issue.title}
            </h1>
          </div>
          <div className="flex shrink-0 gap-2">
            <Link
              to={`/issues/${id}/edit`}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-700 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
            >
              <Pencil aria-hidden="true" size={15} /> Edit
            </Link>
            <button
              type="button"
              onClick={handleDelete}
              disabled={deleting}
              className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-rose-200 px-3 text-sm font-semibold text-rose-700 hover:bg-rose-50 focus:outline-none focus:ring-2 focus:ring-rose-500 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <Trash2 aria-hidden="true" size={15} />
              {deleting ? "Deleting..." : "Delete"}
            </button>
          </div>
        </div>
        <div className="space-y-6 p-5 sm:p-7">
          <div>
            <h2 className="text-sm font-semibold text-slate-900">Description</h2>
            <p className="mt-2 whitespace-pre-wrap text-sm leading-7 text-slate-600">
              {issue.description || "No description provided."}
            </p>
          </div>

          <label className="flex flex-col gap-2 border-t border-slate-100 pt-5 text-sm font-semibold text-slate-700 sm:max-w-xs">
            Update status
            <select
              value={issue.status}
              onChange={changeStatus}
              disabled={updatingStatus}
              aria-label="Update issue status"
              className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 text-sm font-normal text-slate-800 outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:opacity-60"
            >
              {statusOptions.map((status) => <option key={status} value={status}>{status}</option>)}
            </select>
            {updatingStatus && <span role="status" className="text-xs font-normal text-slate-500">Saving status...</span>}
          </label>

          <div className="flex flex-wrap gap-x-6 gap-y-2 border-t border-slate-100 pt-4 text-xs text-slate-500">
            <span className="inline-flex items-center gap-1.5">
              <CalendarDays aria-hidden="true" size={14} />
              Created {new Date(issue.createdAt).toLocaleString()}
            </span>
            <span>Last updated {new Date(issue.updatedAt).toLocaleString()}</span>
          </div>
        </div>
      </article>
    </div>
  );
}
