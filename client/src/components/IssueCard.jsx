import { Link } from "react-router-dom";
import { PriorityBadge, StatusBadge } from "./IssueBadges.jsx";

export default function IssueCard({ issue }) {
  return (
    <Link
      to={`/issues/${issue._id}`}
      className="block rounded-xl border border-slate-200 bg-white p-4 shadow-sm transition hover:border-indigo-200 hover:shadow focus:outline-none focus:ring-2 focus:ring-indigo-500"
    >
      <div className="flex items-start justify-between gap-3">
        <h3 className="min-w-0 text-sm font-semibold leading-5 text-slate-900">
          {issue.title}
        </h3>
        <PriorityBadge priority={issue.priority} />
      </div>
      <p className="mt-2 line-clamp-2 text-sm leading-6 text-slate-500">
        {issue.description}
      </p>
      <div className="mt-4 flex flex-wrap items-center justify-between gap-2">
        <span className="text-xs font-medium text-slate-500">{issue.category}</span>
        <StatusBadge status={issue.status} />
      </div>
    </Link>
  );
}
