import { useState } from "react";
import { Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../features/auth/AuthProvider.jsx";
import Navbar from "./Navbar.jsx";
import Sidebar from "./Sidebar.jsx";

export default function AppLayout() {
  const [menuOpen, setMenuOpen] = useState(false);
  const location = useLocation();
  const { logout } = useAuth();

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 md:flex">
      <Sidebar open={menuOpen} onClose={() => setMenuOpen(false)} />
      <div className="min-w-0 flex-1">
        <Navbar
          menuOpen={menuOpen}
          onMenuClick={() => setMenuOpen((open) => !open)}
          onLogout={logout}
        />
        <main className="mx-auto w-full max-w-7xl p-4 sm:p-7 lg:p-8">
          <Outlet key={location.pathname} />
        </main>
      </div>
    </div>
  );
}
