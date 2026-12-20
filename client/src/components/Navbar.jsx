import { LogOut, Menu, Plus } from "lucide-react";
import { NavLink } from "react-router-dom";

export default function Navbar({ onMenuClick, menuOpen, onLogout }) {
  return (
    <header className="sticky top-0 z-20 flex h-[73px] items-center justify-between border-b border-slate-200 bg-white/95 px-4 backdrop-blur sm:px-7">
      <div className="flex items-center gap-3">
        <button
          type="button"
          onClick={onMenuClick}
          aria-label="Open navigation menu"
          aria-controls="primary-navigation"
          aria-expanded={menuOpen}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-indigo-500 md:hidden"
        >
          <Menu aria-hidden="true" size={19} />
        </button>
        <div>
          <p className="text-sm font-semibold text-slate-900">Project workspace</p>
          <p className="hidden text-xs text-slate-500 sm:block">Track progress, resolve issues</p>
        </div>
      </div>
      <div className="flex items-center gap-2">
        <NavLink
          to="/issues/new"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg bg-indigo-600 px-3.5 text-sm font-semibold text-white shadow-sm transition hover:bg-indigo-700 focus:outline-none focus:ring-2 focus:ring-indigo-500 focus:ring-offset-2"
        >
          <Plus aria-hidden="true" size={17} />
          <span className="hidden sm:inline">New issue</span>
          <span className="sm:hidden">Create</span>
        </NavLink>
        <button
          type="button"
          onClick={onLogout}
          aria-label="Log out of DevDesk"
          className="inline-flex min-h-10 items-center gap-2 rounded-lg border border-slate-200 px-3 text-sm font-semibold text-slate-600 hover:bg-slate-50 focus:outline-none focus:ring-2 focus:ring-indigo-500"
        >
          <LogOut aria-hidden="true" size={16} />
          <span className="hidden sm:inline">Log out</span>
        </button>
      </div>
    </header>
  );
}
