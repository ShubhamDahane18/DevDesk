import { Link } from "react-router-dom";
import {
  categoryOptions,
  priorityOptions,
  statusOptions,
} from "./issueOptions.js";

const fields = [
  { name: "status", label: "Status", options: statusOptions },
  { name: "priority", label: "Priority", options: priorityOptions },
  { name: "category", label: "Category", options: categoryOptions },
];

export default function IssueForm({ form, onChange, onSubmit, saving, isEditing, issueId }) {
  const cancelTo = isEditing ? `/issues/${issueId}` : "/issues";

  return (
    <form
      onSubmit={onSubmit}
      className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm sm:p-7"
    >
      <label className="block">
        <span className="text-sm font-semibold text-slate-700">Title</span>
        <input
          required
          maxLength={120}
          name="title"
          value={form.title}
          onChange={onChange}
          placeholder="Summarize the issue"
          disabled={saving}
          className="mt-2 min-h-11 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
        />
        <span className="mt-1 block text-xs text-slate-400">Up to 120 characters</span>
      </label>

      <label className="block">
        <span className="text-sm font-semibold text-slate-700">Description</span>
        <textarea
          required
          maxLength={2000}
          rows={6}
          name="description"
          value={form.description}
          onChange={onChange}
          placeholder="Describe what happened and what you expected"
          disabled={saving}
          className="mt-2 w-full resize-y rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
        />
        <span className="mt-1 block text-xs text-slate-400">
          {form.description.length}/2000 characters
        </span>
      </label>

      <div className="grid gap-4 sm:grid-cols-3">
        {fields.map(({ name, label, options }) => (
          <label key={name} className="block">
            <span className="text-sm font-semibold text-slate-700">{label}</span>
            <select
              name={name}
              value={form[name]}
              onChange={onChange}
              disabled={saving}
              className="mt-2 min-h-11 w-full rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100 disabled:bg-slate-50"
            >
              {options.map((option) => <option key={option} value={option}>{option}</option>)}
            </select>
          </label>
        ))}
      </div>

      <div className="flex flex-col-reverse justify-end gap-3 border-t border-slate-100 pt-5 sm:flex-row">
        <Link
          to={cancelTo}
          className="inline-flex min-h-11 items-center justify-center rounded-lg border border-slate-200 px-4 text-sm font-semibold text-slate-700 hover:bg-slate-50"
        >
          Cancel
        </Link>
        <button
          type="submit"
          disabled={saving}
          className="min-h-11 rounded-lg bg-indigo-600 px-5 text-sm font-semibold text-white shadow-sm hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {saving ? "Saving..." : isEditing ? "Save changes" : "Create issue"}
        </button>
      </div>
    </form>
  );
}

