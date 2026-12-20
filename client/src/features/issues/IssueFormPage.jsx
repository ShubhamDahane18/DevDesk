import { useCallback, useEffect, useState } from "react";
import { ArrowLeft } from "lucide-react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { ErrorState, LoadingState } from "../../components/Feedback.jsx";
import { getErrorMessage } from "../../services/api.js";
import { createIssue, getIssue, replaceIssue } from "./issuesApi.js";
import IssueForm from "./IssueForm.jsx";
import { useToast } from "../../services/toast.jsx";

const initialForm = {
  title: "",
  description: "",
  status: "Open",
  priority: "Medium",
  category: "Other",
};

export default function IssueFormPage() {
  const { id } = useParams();
  const isEditing = Boolean(id);
  const navigate = useNavigate();
  const { notify } = useToast();
  const [form, setForm] = useState(initialForm);
  const [loading, setLoading] = useState(isEditing);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const loadIssue = useCallback(async (signal) => {
    if (!isEditing) return;
    setLoading(true);
    setError("");
    try {
      const issue = await getIssue(id, { signal });
      if (signal?.aborted) return;
      setForm({
        title: issue.title,
        description: issue.description,
        status: issue.status,
        priority: issue.priority,
        category: issue.category,
      });
    } catch (requestError) {
      if (!signal?.aborted) setError(getErrorMessage(requestError));
    } finally {
      if (!signal?.aborted) setLoading(false);
    }
  }, [id, isEditing]);

  useEffect(() => {
    const controller = new AbortController();
    loadIssue(controller.signal);
    return () => controller.abort();
  }, [loadIssue]);

  function updateField(event) {
    const { name, value } = event.target;
    setForm((current) => ({ ...current, [name]: value }));
  }

  async function submitForm(event) {
    event.preventDefault();
    if (saving) return;

    setSaving(true);
    setError("");
    try {
      const issue = isEditing
        ? await replaceIssue(id, form)
        : await createIssue(form);
      notify(isEditing ? "Issue changes saved." : "Issue created.");
      navigate(`/issues/${issue._id}`, { replace: true });
    } catch (requestError) {
      const message = getErrorMessage(requestError);
      setError(message);
      notify(message, "error");
    } finally {
      setSaving(false);
    }
  }

  if (loading) return <LoadingState label="Loading issue..." />;
  if (isEditing && error && !form.title) {
    return (
      <div className="space-y-4">
        <ErrorState message={error} onRetry={() => loadIssue()} />
        <Link to="/issues" className="text-sm font-semibold text-indigo-600 hover:text-indigo-700">
          Back to issues
        </Link>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <Link
        to={isEditing ? `/issues/${id}` : "/issues"}
        className="inline-flex min-h-9 items-center gap-2 rounded px-1 text-sm font-medium text-slate-500 hover:text-slate-900 focus:outline-none focus:ring-2 focus:ring-indigo-500"
      >
        <ArrowLeft aria-hidden="true" size={16} />
        {isEditing ? "Back to issue" : "Back to issues"}
      </Link>
      <div>
        <p className="text-sm font-medium text-indigo-600">Issue workspace</p>
        <h1 className="mt-1 text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
          {isEditing ? "Edit issue" : "Create an issue"}
        </h1>
        <p className="mt-1 text-sm text-slate-500">
          Add the details your team needs to take action.
        </p>
      </div>
      {error && <ErrorState message={error} />}
      <IssueForm
        form={form}
        onChange={updateField}
        onSubmit={submitForm}
        saving={saving}
        isEditing={isEditing}
        issueId={id}
      />
    </div>
  );
}
