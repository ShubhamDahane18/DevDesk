import { Link } from "react-router-dom";
import { PriorityBadge, StatusBadge } from "./IssueBadges.jsx";
import IssueCard from "./IssueCard.jsx";

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(new Date(value));
}

export default function IssueTable({ issues }) {
  return (
    <>
      <div className="hidden overflow-x-auto md:block">
        <table className="w-full min-w-[760px] text-left">
          <thead className="border-b border-slate-100 bg-slate-50/70 text-xs font-semibold uppercase tracking-wide text-slate-500">
            <tr>
              <th scope="col" className="px-5 py-3">Issue</th>
              <th scope="col" className="px-4 py-3">Category</th>
              <th scope="col" className="px-4 py-3">Priority</th>
              <th scope="col" className="px-4 py-3">Status</th>
              <th scope="col" className="px-5 py-3 text-right">Updated</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {issues.map((issue) => (
              <tr key={issue._id} className="transition hover:bg-slate-50">
                <td className="max-w-[360px] px-5 py-4">
                  <Link
                    to={`/issues/${issue._id}`}
                    className="block rounded-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  >
                    <span className="block truncate text-sm font-semibold text-slate-900">
                      {issue.title}
                    </span>
                    <span className="mt-1 block truncate text-xs text-slate-500">
                      {issue.description}
                    </span>
                  </Link>
                </td>
                <td className="px-4 py-4 text-sm text-slate-600">{issue.category}</td>
                <td className="px-4 py-4"><PriorityBadge priority={issue.priority} /></td>
                <td className="px-4 py-4"><StatusBadge status={issue.status} /></td>
                <td className="px-5 py-4 text-right text-xs text-slate-500">
                  {formatDate(issue.updatedAt)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="grid gap-3 p-3 md:hidden">
        {issues.map((issue) => <IssueCard key={issue._id} issue={issue} />)}
      </div>
    </>
  );
}
