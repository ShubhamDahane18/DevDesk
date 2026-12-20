import { useCallback, useEffect, useState } from "react";
import {
  ArrowUpRight,
  CircleCheck,
  CircleDot,
  Clock3,
  Flame,
  Layers3,
} from "lucide-react";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";
import { Link } from "react-router-dom";
import EmptyState from "../../components/EmptyState.jsx";
import { ErrorState, LoadingState } from "../../components/Feedback.jsx";
import { PriorityBadge, StatusBadge } from "../../components/IssueBadges.jsx";
import StatCard from "../../components/StatCard.jsx";
import { getErrorMessage } from "../../services/api.js";
import { getDashboardStats } from "../issues/issuesApi.js";

const statusColors = {
  Open: "#0ea5e9",
  "In Progress": "#f59e0b",
  Resolved: "#10b981",
};
const priorityColors = {
  Low: "#94a3b8",
  Medium: "#3b82f6",
  High: "#f97316",
  Critical: "#e11d48",
};

function formatDate(value) {
  return new Intl.DateTimeFormat(undefined, {
    month: "short",
    day: "numeric",
  }).format(new Date(value));
}

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [error, setError] = useState("");

  const loadDashboard = useCallback(async (signal) => {
    setError("");
    try {
      const data = await getDashboardStats({ signal });
      if (!signal?.aborted) setStats(data);
    } catch (requestError) {
      if (!signal?.aborted) setError(getErrorMessage(requestError));
    }
  }, []);

  useEffect(() => {
    const controller = new AbortController();
    loadDashboard(controller.signal);
    return () => controller.abort();
  }, [loadDashboard]);

  if (!stats && error) return <ErrorState message={error} onRetry={() => loadDashboard()} />;
  if (!stats) return <LoadingState label="Loading your dashboard..." />;

  const statusData = Object.entries(stats.byStatus || {}).map(([name, value]) => ({
    name,
    value,
  }));
  const priorityData = Object.entries(stats.byPriority || {}).map(([name, count]) => ({
    name,
    count,
  }));
  const recentIssues = stats.recentIssues || [];
  const cards = [
    { label: "Total issues", value: stats.total, icon: Layers3, tone: "indigo" },
    { label: "Open", value: stats.byStatus?.Open || 0, icon: CircleDot, tone: "sky" },
    { label: "In progress", value: stats.byStatus?.["In Progress"] || 0, icon: Clock3, tone: "amber" },
    { label: "Resolved", value: stats.byStatus?.Resolved || 0, icon: CircleCheck, tone: "emerald" },
    { label: "Critical", value: stats.byPriority?.Critical || 0, icon: Flame, tone: "rose" },
  ];

  return (
    <div className="space-y-7">
      <div className="flex flex-col justify-between gap-3 sm:flex-row sm:items-end">
        <div>
          <p className="text-sm font-medium text-indigo-600">Workspace overview</p>
          <h1 className="mt-1 text-2xl font-bold tracking-tight sm:text-3xl">Dashboard</h1>
          <p className="mt-1 text-sm text-slate-500">A live view of your team's issue queue.</p>
        </div>
        <Link
          to="/issues"
          className="inline-flex min-h-10 items-center gap-1 self-start rounded-lg px-2 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500 sm:self-auto"
        >
          View all issues <ArrowUpRight aria-hidden="true" size={16} />
        </Link>
      </div>

      {error && <ErrorState message={error} onRetry={() => loadDashboard()} />}

      <section aria-label="Issue summary" className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        {cards.map((card) => <StatCard key={card.label} {...card} />)}
      </section>

      <section className="grid gap-5 xl:grid-cols-2">
        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <h2 className="font-semibold text-slate-900">Issues by status</h2>
            <p className="mt-1 text-sm text-slate-500">Current distribution across the workflow</p>
          </div>
          {statusData.length ? (
            <div className="mt-4 h-64" role="img" aria-label="Pie chart showing issue counts by status">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={statusData} dataKey="value" nameKey="name" innerRadius={58} outerRadius={88} paddingAngle={4}>
                    {statusData.map((item) => (
                      <Cell key={item.name} fill={statusColors[item.name] || "#94a3b8"} />
                    ))}
                  </Pie>
                  <Tooltip />
                </PieChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState title="No status data yet" description="Create an issue to see it represented here." />
          )}
          <div className="flex flex-wrap justify-center gap-x-5 gap-y-2 text-xs text-slate-600">
            {Object.entries(statusColors).map(([name, color]) => (
              <span key={name} className="inline-flex items-center gap-2">
                <span aria-hidden="true" className="size-2 rounded-full" style={{ backgroundColor: color }} />
                {name}
              </span>
            ))}
          </div>
        </article>

        <article className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div>
            <h2 className="font-semibold text-slate-900">Issues by priority</h2>
            <p className="mt-1 text-sm text-slate-500">Understand where to focus next</p>
          </div>
          {priorityData.length ? (
            <div className="mt-4 h-72" role="img" aria-label="Bar chart showing issue counts by priority">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={priorityData} margin={{ top: 8, right: 12, bottom: 4, left: -18 }}>
                  <CartesianGrid stroke="#e2e8f0" strokeDasharray="4 4" vertical={false} />
                  <XAxis dataKey="name" axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                  <YAxis allowDecimals={false} axisLine={false} tickLine={false} tick={{ fontSize: 12, fill: "#64748b" }} />
                  <Tooltip cursor={{ fill: "#f8fafc" }} />
                  <Bar dataKey="count" name="Issues" radius={[5, 5, 0, 0]}>
                    {priorityData.map((item) => (
                      <Cell key={item.name} fill={priorityColors[item.name] || "#6366f1"} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <EmptyState title="No priority data yet" description="Create an issue to see it represented here." />
          )}
        </article>
      </section>

      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <div>
            <h2 className="font-semibold text-slate-900">Recent issues</h2>
            <p className="mt-1 text-sm text-slate-500">Recently created issues from your workspace</p>
          </div>
          <Link to="/issues" className="rounded px-2 py-1 text-sm font-semibold text-indigo-600 hover:bg-indigo-50 focus:outline-none focus:ring-2 focus:ring-indigo-500">
            See all
          </Link>
        </div>
        {recentIssues.length ? (
          <div className="divide-y divide-slate-100">
            {recentIssues.map((issue) => (
              <Link
                key={issue._id}
                to={`/issues/${issue._id}`}
                className="flex flex-col gap-3 px-5 py-4 transition hover:bg-slate-50 sm:flex-row sm:items-center sm:justify-between"
              >
                <div className="min-w-0">
                  <p className="truncate text-sm font-semibold text-slate-900">{issue.title}</p>
                  <p className="mt-1 text-xs text-slate-500">
                    {issue.category} · Created {formatDate(issue.createdAt)}
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <PriorityBadge priority={issue.priority} />
                  <StatusBadge status={issue.status} />
                </div>
              </Link>
            ))}
          </div>
        ) : (
          <EmptyState
            title="No issues yet"
            description="Create your first issue to start tracking work."
            action={
              <Link to="/issues/new" className="inline-flex min-h-10 items-center rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700">
                Create issue
              </Link>
            }
          />
        )}
      </section>
    </div>
  );
}
