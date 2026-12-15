import { useState } from "react";
import { useAuth } from "../context/useAuth";
import DashboardSidebar from "./DashboardSidebar";

function MenuIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 6h16M4 12h16M4 18h16" />
    </svg>
  );
}

function DashboardLayout({ title, children }) {
  const { user, logout } = useAuth();
  const [menuOpen, setMenuOpen] = useState(false);
  const initial = (user?.correoRegistro || "U").charAt(0).toUpperCase();

  return (
    <div className="min-h-screen bg-violet-50">
      <div className="flex">
        <DashboardSidebar
          onLogout={logout}
          open={menuOpen}
          onClose={() => setMenuOpen(false)}
          perfilesHabilitado={Boolean(user?.perfilesHabilitado)}
        />

        <div className="flex min-h-screen flex-1 flex-col">
          <header className="flex items-center justify-between gap-3 px-6 py-6 sm:px-10">
            <div className="flex min-w-0 items-center gap-3">
              <button
                type="button"
                onClick={() => setMenuOpen(true)}
                className="grid h-10 w-10 shrink-0 place-items-center rounded-lg border border-slate-300 text-slate-700 transition hover:bg-white lg:hidden"
                aria-label="Abrir menú"
              >
                <MenuIcon />
              </button>
              <h1 className="break-words text-xl font-bold leading-tight text-violet-950 sm:text-3xl">
                {title}
              </h1>
            </div>

            <div className="flex items-center gap-3">
              <span className="hidden max-w-[16rem] truncate text-sm text-slate-500 sm:inline-block sm:align-middle">
                {user?.correoRegistro}
              </span>
              <div className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-violet-700 text-sm font-semibold text-white">
                {initial}
              </div>
            </div>
          </header>

          <main className="flex-1 px-6 pb-10 sm:px-10">{children}</main>
        </div>
      </div>
    </div>
  );
}

export default DashboardLayout;
