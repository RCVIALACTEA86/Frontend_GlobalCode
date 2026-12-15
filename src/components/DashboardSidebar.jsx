import { NavLink } from "react-router-dom";
import Brand from "./Brand";

function TestIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5 shrink-0"
    >
      <rect x="8" y="3" width="8" height="4" rx="1" strokeLinejoin="round" />
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M16 5h2a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V7a2 2 0 0 1 2-2h2"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 15 2 2 4-4" />
    </svg>
  );
}

function DocumentIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5 shrink-0"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M6 3h8l4 4v14H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 3v4h4M8 12h8M8 16h6" />
    </svg>
  );
}

function ProfileIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5 shrink-0"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9 13h6M9 16h4" />
    </svg>
  );
}

function CardIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5 shrink-0"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 7a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 10h18M7 15h4" />
    </svg>
  );
}

function LogoutIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M15 12H3m0 0 3.5-3.5M3 12l3.5 3.5M10 4h8a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-8"
      />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      className="h-5 w-5"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

const navItems = [
  { to: "/documentacion", label: "Documentación de Pruebas", icon: DocumentIcon },
  { to: "/home", label: "Peticiones de Test", icon: TestIcon },
  { to: "/documentacion-perfiles", label: "Documentación & Perfiles", icon: ProfileIcon },
];

function SidebarContent({ onLogout, onNavigate, onClose, perfilesHabilitado }) {
  const items = navItems.filter(
    (item) => item.to !== "/documentacion-perfiles" || perfilesHabilitado,
  );
  return (
    <>
      <div className="flex items-center justify-between gap-2">
        <Brand variant="light" />
        {onClose && (
          <button
            type="button"
            onClick={onClose}
            className="rounded-lg p-1.5 text-white/80 transition hover:bg-white/10 hover:text-white lg:hidden"
            aria-label="Cerrar menú"
          >
            <CloseIcon />
          </button>
        )}
      </div>

      <nav className="mt-8 space-y-1">
        {items.map(({ to, label, icon: Icon }) => (
          <NavLink
            key={to}
            to={to}
            end={to === "/home"}
            onClick={onNavigate}
            className={({ isActive }) =>
              `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium leading-snug transition ${
                isActive
                  ? "bg-white/15 text-white shadow-sm shadow-black/5"
                  : "text-violet-100/80 hover:bg-white/10 hover:text-white"
              }`
            }
          >
            <Icon />
            <span className="min-w-0">{label}</span>
          </NavLink>
        ))}
      </nav>

      <div className="mt-auto space-y-1 border-t border-white/15 pt-4">
        <NavLink
          to="/planes"
          onClick={onNavigate}
          className={({ isActive }) =>
            `flex items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium leading-snug transition ${
              isActive
                ? "bg-white/15 text-white shadow-sm shadow-black/5"
                : "text-violet-100/80 hover:bg-white/10 hover:text-white"
            }`
          }
        >
          <CardIcon />
          <span className="min-w-0">Planes</span>
        </NavLink>
        <button
          type="button"
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-4 py-3 text-sm font-medium text-violet-100/80 transition hover:bg-white/10 hover:text-white"
        >
          <LogoutIcon />
          Cerrar sesión
        </button>
      </div>
    </>
  );
}

function DashboardSidebar({ onLogout, open = false, onClose, perfilesHabilitado = false }) {
  return (
    <>
      {/* Sidebar de escritorio */}
      <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-hidden rounded-r-3xl bg-gradient-to-b from-[#7c3aed] via-[#6d28d9] to-[#4c1d95] p-6 lg:flex">
        <SidebarContent onLogout={onLogout} perfilesHabilitado={perfilesHabilitado} />
      </aside>

      {/* Fondo del drawer (móvil/tablet) */}
      <div
        className={`fixed inset-0 z-40 bg-black/40 transition-opacity lg:hidden ${
          open ? "opacity-100" : "pointer-events-none opacity-0"
        }`}
        onClick={onClose}
        aria-hidden="true"
      />

      {/* Drawer (móvil/tablet) */}
      <aside
        className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto rounded-r-3xl bg-gradient-to-b from-[#7c3aed] via-[#6d28d9] to-[#4c1d95] p-6 shadow-2xl transition-transform duration-300 lg:hidden ${
          open ? "translate-x-0" : "-translate-x-full"
        }`}
      >
        <SidebarContent
          onLogout={onLogout}
          onNavigate={onClose}
          onClose={onClose}
          perfilesHabilitado={perfilesHabilitado}
        />
      </aside>
    </>
  );
}

export default DashboardSidebar;
