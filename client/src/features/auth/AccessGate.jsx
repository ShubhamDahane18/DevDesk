import { useState } from "react";
import { CircleDot } from "lucide-react";
import { useAuth } from "./AuthProvider.jsx";

export default function AccessGate({ children }) {
  const { authenticated, error, loading, login } = useAuth();
  const [password, setPassword] = useState("");

  async function submit(event) {
    event.preventDefault();
    const accepted = await login(password);
    if (accepted) setPassword("");
  }

  if (authenticated) return children;

  return (
    <main className="flex min-h-screen items-center justify-center bg-slate-50 p-4">
      <section className="w-full max-w-sm rounded-2xl border border-slate-200 bg-white p-7 shadow-sm">
        <div className="flex items-center gap-3">
          <span className="flex size-10 items-center justify-center rounded-xl bg-indigo-600 text-white">
            <CircleDot aria-hidden="true" size={21} />
          </span>
          <div>
            <h1 className="text-lg font-bold tracking-tight text-slate-900">DevDesk</h1>
            <p className="text-sm text-slate-500">Shared workspace access</p>
          </div>
        </div>
        <form onSubmit={submit} className="mt-7 space-y-4">
          <label className="block">
            <span className="text-sm font-semibold text-slate-700">Access password</span>
            <input
              autoComplete="current-password"
              autoFocus
              required
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="mt-2 min-h-11 w-full rounded-lg border border-slate-200 px-3.5 py-2.5 text-sm outline-none focus:border-indigo-400 focus:ring-2 focus:ring-indigo-100"
            />
          </label>
          {error && <p role="alert" className="text-sm text-rose-700">{error}</p>}
          <button
            type="submit"
            disabled={loading || !password}
            className="min-h-11 w-full rounded-lg bg-indigo-600 px-4 text-sm font-semibold text-white hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Checking access..." : "Continue"}
          </button>
        </form>
        <p className="mt-4 text-xs leading-5 text-slate-500">
          Ask the workspace owner for the shared access password.
        </p>
      </section>
    </main>
  );
}
