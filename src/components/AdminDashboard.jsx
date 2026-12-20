import { Fragment, useEffect, useState } from "react";
import Brand from "./Brand";
import PasswordField from "./PasswordField";
import AdminFolios from "./AdminFolios";
import AdminDocumentos from "./AdminDocumentos";
import AdminCorreo from "./AdminCorreo";
import AdminPlantillasCorreo from "./AdminPlantillasCorreo";
import {
  listarUsuariosRequest,
  eliminarUsuarioRequest,
  actualizarPerfilesHabilitadoRequest,
  listarAdminsRequest,
  crearAdminRequest,
} from "../api/admin";
import { useNotify } from "../context/useNotify";

const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder-slate-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 sm:text-sm";
const labelClass = "mb-1 block text-xs font-medium text-slate-500";

function UsersIcon() {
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
        d="M16 19v-1.5a4 4 0 0 0-4-4H6a4 4 0 0 0-4 4V19M9 9.5a3.5 3.5 0 1 0 0-7 3.5 3.5 0 0 0 0 7ZM22 19v-1.5a4 4 0 0 0-3-3.87M16.5 2.63a4 4 0 0 1 0 7.75"
      />
    </svg>
  );
}

function ShieldIcon() {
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
        d="M12 3 5 6v5c0 4.2 2.9 7.6 7 9 4.1-1.4 7-4.8 7-9V6l-7-3Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="m9.5 12 1.8 1.8 3.7-3.8" />
    </svg>
  );
}

function FoliosIcon() {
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
        d="M8 3h8a1 1 0 0 1 1 1v16a1 1 0 0 1-1 1H8a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M9.5 8h5M9.5 12h5M9.5 16h3" />
    </svg>
  );
}

function DocumentosIcon() {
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
      <path strokeLinecap="round" strokeLinejoin="round" d="M12 11v5m0 0 2-2m-2 2-2-2" />
    </svg>
  );
}

function MailIcon() {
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
        d="M4 6h16a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="m3 8 9 6 9-6" />
    </svg>
  );
}

function PlantillasIcon() {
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
        d="M4 5a2 2 0 0 1 2-2h12a2 2 0 0 1 2 2v14a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V5Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="m9 9-2 3 2 3M15 9l2 3-2 3M13 8l-2 8" />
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

function formatFecha(value) {
  if (!value) return "—";
  return new Date(value).toLocaleDateString("es", { dateStyle: "medium" });
}

function formatFechaHora(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("es", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function claveDia(value) {
  if (!value) return "sin-fecha";
  const fecha = new Date(value);
  if (Number.isNaN(fecha.getTime())) return "sin-fecha";
  const mes = String(fecha.getMonth() + 1).padStart(2, "0");
  const dia = String(fecha.getDate()).padStart(2, "0");
  return `${fecha.getFullYear()}-${mes}-${dia}`;
}

function etiquetaDia(value) {
  if (!value) return "Sin fecha";
  const fecha = new Date(value);
  if (Number.isNaN(fecha.getTime())) return "Sin fecha";
  const hoy = new Date();
  const ayer = new Date();
  ayer.setDate(hoy.getDate() - 1);
  const clave = claveDia(fecha);
  if (clave === claveDia(hoy)) return "Hoy";
  if (clave === claveDia(ayer)) return "Ayer";
  return fecha.toLocaleDateString("es", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });
}

function planLabel(item) {
  if (item.plan_tipo === "ilimitado") return "Ilimitado mensual";
  if (item.plan_tipo === "unico") return "Acceso 24 h";
  return "Plan";
}

function nombreCompleto(persona) {
  return [persona.nombres, persona.apellidos].filter(Boolean).join(" ").trim() || "Sin nombre";
}

function inicial(persona) {
  const base = nombreCompleto(persona);
  return (base === "Sin nombre" ? persona.correoregistro : base).charAt(0).toUpperCase();
}

function Avatar({ persona }) {
  return (
    <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-violet-100 text-sm font-semibold text-violet-700">
      {inicial(persona)}
    </div>
  );
}

function EstadoBadge({ enviado }) {
  return enviado ? (
    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
      Enviado
    </span>
  ) : (
    <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
      <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
      Pendiente
    </span>
  );
}

function ToggleSwitch({ checked, onChange, disabled, label }) {
  return (
    <button
      type="button"
      role="switch"
      aria-checked={checked}
      aria-label={label}
      onClick={onChange}
      disabled={disabled}
      className={`relative inline-flex h-6 w-11 shrink-0 items-center rounded-full transition disabled:cursor-not-allowed disabled:opacity-60 ${
        checked ? "bg-violet-600" : "bg-slate-300"
      }`}
    >
      <span
        className={`inline-block h-5 w-5 rounded-full bg-white shadow transition ${
          checked ? "translate-x-[1.375rem]" : "translate-x-0.5"
        }`}
      />
    </button>
  );
}

function RolBadge({ rol }) {
  const esSuper = rol === "superadmin";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
        esSuper ? "bg-violet-100 text-violet-700" : "bg-sky-50 text-sky-700"
      }`}
    >
      {esSuper ? "Superadmin" : "Admin"}
    </span>
  );
}

function SidebarContent({ admin, view, onSelect, onLogout, onClose }) {
  const items = [
    { id: "usuarios", label: "Usuarios", icon: UsersIcon },
    { id: "folios", label: "Registros de Folios", icon: FoliosIcon },
    { id: "documentos", label: "Documentos de Usuarios", icon: DocumentosIcon },
    { id: "correo", label: "Configuración de Correo", icon: MailIcon },
    { id: "plantillas", label: "Plantillas de Correo", icon: PlantillasIcon },
  ];
  if (admin.rol === "superadmin") {
    items.push({ id: "admins", label: "Admin", icon: ShieldIcon });
  }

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

      <p className="mt-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-violet-200/80">
        Panel de Administración
      </p>

      <nav className="mt-8 space-y-1">
        {items.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            type="button"
            onClick={() => {
              onSelect(id);
              onClose?.();
            }}
            className={`flex w-full items-center justify-start gap-3 rounded-xl px-4 py-3 text-left text-sm font-medium transition ${
              view === id
                ? "bg-white/15 text-white shadow-sm shadow-black/5"
                : "text-violet-100/80 hover:bg-white/10 hover:text-white"
            }`}
          >
            <Icon />
            <span className="min-w-0">{label}</span>
          </button>
        ))}
      </nav>

      <div className="mt-auto space-y-2 border-t border-white/15 pt-4">
        <p className="truncate px-4 text-xs text-violet-200/80">{admin.correoRegistro}</p>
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

function AdminDashboard({ admin, onLogout }) {
  const { notify } = useNotify();
  const [view, setView] = useState("usuarios");
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [menuOpen, setMenuOpen] = useState(false);
  const [reload, setReload] = useState(0);

  const [createMsg, setCreateMsg] = useState(null);
  const [creating, setCreating] = useState(false);
  const [deletingId, setDeletingId] = useState(null);
  const [togglingId, setTogglingId] = useState(null);

  const selectView = (id) => {
    if (id === view) return;
    setView(id);
    setLoading(true);
    setError("");
  };

  useEffect(() => {
    if (view === "folios" || view === "documentos" || view === "correo" || view === "plantillas") {
      return undefined;
    }

    let active = true;

    const request = view === "admins" ? listarAdminsRequest : listarUsuariosRequest;

    request()
      .then((res) => {
        if (active) setItems(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "No se pudo cargar la información");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, [view, reload]);

  const handleLogout = async () => {
    try {
      await onLogout();
    } catch {
      /* noop */
    }
  };

  const handleCrearAdmin = async (e) => {
    e.preventDefault();
    setCreateMsg(null);

    const formData = new FormData(e.target);
    const correoRegistro = formData.get("correoRegistro")?.trim();
    const password = formData.get("password");

    if (!correoRegistro || !emailRegex.test(correoRegistro)) {
      setCreateMsg({ type: "error", text: "Ingresa un correo con formato válido" });
      return;
    }

    if (!password || password.length < 6) {
      setCreateMsg({
        type: "error",
        text: "La contraseña debe tener al menos 6 caracteres",
      });
      return;
    }

    setCreating(true);
    try {
      await crearAdminRequest({
        nombres: formData.get("nombres")?.trim() || undefined,
        apellidos: formData.get("apellidos")?.trim() || undefined,
        correoRegistro,
        password,
      });
      e.target.reset();
      setCreateMsg(null);
      notify({ message: "Cuenta de administrador creada correctamente." });
      setLoading(true);
      setReload((value) => value + 1);
    } catch (err) {
      setCreateMsg({
        type: "error",
        text: err.response?.data?.message || "No se pudo crear la cuenta",
      });
    } finally {
      setCreating(false);
    }
  };

  const ejecutarEliminarUsuario = async (usuario) => {
    setError("");
    setDeletingId(usuario.idusuario);
    try {
      await eliminarUsuarioRequest(usuario.idusuario);
      setItems((prev) => prev.filter((item) => item.idusuario !== usuario.idusuario));
      notify({ message: "Usuario eliminado correctamente." });
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo eliminar el usuario");
    } finally {
      setDeletingId(null);
    }
  };

  const handleTogglePerfiles = async (usuario) => {
    const nuevoEstado = !usuario.perfiles_habilitado;
    setError("");
    setTogglingId(usuario.idusuario);
    try {
      const res = await actualizarPerfilesHabilitadoRequest(usuario.idusuario, nuevoEstado);
      const habilitado = Boolean(res.data?.perfiles_habilitado);
      setItems((prev) =>
        prev.map((item) =>
          item.idusuario === usuario.idusuario
            ? { ...item, perfiles_habilitado: habilitado }
            : item,
        ),
      );
      notify({
        message: habilitado
          ? "Sección Documentación & Perfiles habilitada para el usuario."
          : "Sección Documentación & Perfiles deshabilitada para el usuario.",
      });
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo actualizar la sección del usuario");
    } finally {
      setTogglingId(null);
    }
  };

  const handleEliminarUsuario = (usuario) => {
    notify({
      type: "error",
      title: "Eliminar usuario",
      message: `¿Eliminar a "${nombreCompleto(usuario)}" (${usuario.correoregistro})? Se borrarán sus archivos y registros de pago.`,
      confirm: true,
      duration: 0,
      acceptLabel: "Aceptar",
      cancelLabel: "Cancelar",
      onAccept: () => ejecutarEliminarUsuario(usuario),
    });
  };

  const esVistaUsuarios = view === "usuarios";
  const esVistaFolios = view === "folios";
  const esVistaDocumentos = view === "documentos";
  const esVistaCorreo = view === "correo";
  const esVistaPlantillas = view === "plantillas";
  const esVistaPropia = esVistaFolios || esVistaDocumentos || esVistaCorreo || esVistaPlantillas;
  const enviados = items.filter((item) => item.archivos_completos).length;
  const pendientes = items.length - enviados;

  const titulo = esVistaFolios
    ? "Registros de Folios"
    : esVistaDocumentos
      ? "Documentos de Usuarios"
      : esVistaCorreo
        ? "Configuración de Correo"
        : esVistaPlantillas
          ? "Plantillas de Correo"
          : esVistaUsuarios
            ? "Usuarios registrados"
            : "Cuentas de administración";
  const subtitulo = esVistaFolios
    ? "Gestiona los folios de empresa y los folios de acceso"
    : esVistaDocumentos
      ? "Consulta y descarga los archivos de cada aspirante"
      : esVistaCorreo
        ? "Configura los correos personalizados de tu dominio con cPanel"
        : esVistaPlantillas
          ? "Crea y administra las plantillas HTML para los correos automáticos"
          : esVistaUsuarios
            ? "Usuarios registrados en la plataforma"
            : "Gestiona las cuentas con rol de administrador";

  return (
    <div className="min-h-screen bg-violet-50">
      <div className="flex">
        <aside className="sticky top-0 hidden h-screen w-64 shrink-0 flex-col overflow-hidden rounded-r-3xl bg-gradient-to-b from-[#7c3aed] via-[#6d28d9] to-[#4c1d95] p-6 lg:flex">
          <SidebarContent admin={admin} view={view} onSelect={selectView} onLogout={handleLogout} />
        </aside>

        <div
          className={`fixed inset-0 z-40 bg-black/40 transition-opacity lg:hidden ${
            menuOpen ? "opacity-100" : "pointer-events-none opacity-0"
          }`}
          onClick={() => setMenuOpen(false)}
          aria-hidden="true"
        />

        <aside
          className={`fixed inset-y-0 left-0 z-50 flex w-64 flex-col overflow-y-auto rounded-r-3xl bg-gradient-to-b from-[#7c3aed] via-[#6d28d9] to-[#4c1d95] p-6 shadow-2xl transition-transform duration-300 lg:hidden ${
            menuOpen ? "translate-x-0" : "-translate-x-full"
          }`}
        >
          <SidebarContent
            admin={admin}
            view={view}
            onSelect={selectView}
            onLogout={handleLogout}
            onClose={() => setMenuOpen(false)}
          />
        </aside>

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
              <div className="min-w-0">
                <h1 className="break-words text-xl font-bold leading-tight text-violet-950 sm:text-3xl">
                  {titulo}
                </h1>
                <p className="mt-1 break-words text-sm text-slate-500">{subtitulo}</p>
              </div>
            </div>

            <span className="hidden shrink-0 rounded-full bg-violet-700 px-3 py-1 text-xs font-semibold text-white sm:inline-block">
              {admin.rol === "superadmin" ? "Superadmin" : "Admin"}
            </span>
          </header>

          <main className="flex-1 px-6 pb-10 sm:px-10">
            <div className="flex flex-col gap-6">
              {esVistaUsuarios && (
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
                  <div className="rounded-2xl bg-white px-5 py-4 shadow-sm ring-1 ring-slate-200">
                    <p className="break-words text-xs font-medium uppercase leading-tight tracking-wider text-slate-500">
                      Total usuarios
                    </p>
                    <p className="mt-2 text-2xl font-bold text-violet-950">{items.length}</p>
                  </div>
                  <div className="rounded-2xl bg-white px-5 py-4 shadow-sm ring-1 ring-slate-200">
                    <p className="break-words text-xs font-medium uppercase leading-tight tracking-wider text-slate-500">
                      Archivos recibidos
                    </p>
                    <p className="mt-2 text-2xl font-bold text-emerald-600">{enviados}</p>
                  </div>
                  <div className="rounded-2xl bg-white px-5 py-4 shadow-sm ring-1 ring-slate-200">
                    <p className="break-words text-xs font-medium uppercase leading-tight tracking-wider text-slate-500">
                      Pendientes
                    </p>
                    <p className="mt-2 text-2xl font-bold text-amber-600">{pendientes}</p>
                  </div>
                </div>
              )}

              {view === "admins" && (
                <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
                  <h2 className="text-lg font-bold text-violet-950">
                    Nueva cuenta de administrador
                  </h2>
                  <p className="mt-1 text-sm text-slate-500">
                    Crea una cuenta con rol de administrador para acceder a este panel.
                  </p>

                  {createMsg && (
                    <p
                      className={`mt-4 rounded-lg px-3 py-2 text-sm ${
                        createMsg.type === "success"
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-rose-50 text-rose-600"
                      }`}
                    >
                      {createMsg.text}
                    </p>
                  )}

                  <form
                    onSubmit={handleCrearAdmin}
                    className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2"
                  >
                    <div>
                      <label htmlFor="admin-nombres" className={labelClass}>
                        Nombres
                      </label>
                      <input
                        id="admin-nombres"
                        name="nombres"
                        type="text"
                        placeholder="Opcional"
                        autoComplete="off"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="admin-apellidos" className={labelClass}>
                        Apellidos
                      </label>
                      <input
                        id="admin-apellidos"
                        name="apellidos"
                        type="text"
                        placeholder="Opcional"
                        autoComplete="off"
                        className={inputClass}
                      />
                    </div>
                    <div>
                      <label htmlFor="admin-correo" className={labelClass}>
                        Correo
                      </label>
                      <input
                        id="admin-correo"
                        name="correoRegistro"
                        type="email"
                        placeholder="correo@ejemplo.com"
                        autoComplete="off"
                        className={inputClass}
                        required
                      />
                    </div>
                    <div>
                      <label htmlFor="admin-password" className={labelClass}>
                        Contraseña
                      </label>
                      <PasswordField
                        id="admin-password"
                        name="password"
                        placeholder="Mínimo 6 caracteres"
                        autoComplete="new-password"
                        minLength={6}
                      />
                    </div>

                    <div className="sm:col-span-2">
                      <button
                        type="submit"
                        disabled={creating}
                        className="w-full rounded-lg bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                      >
                        {creating ? "Creando…" : "Crear administrador"}
                      </button>
                    </div>
                  </form>
                </section>
              )}

              {esVistaFolios && <AdminFolios />}

              {esVistaDocumentos && <AdminDocumentos />}

              {esVistaCorreo && <AdminCorreo />}

              {esVistaPlantillas && <AdminPlantillasCorreo />}

              {!esVistaPropia && error && (
                <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</p>
              )}

              {!esVistaPropia && (
                <section className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
                  <div className="flex items-center justify-between gap-3 border-b border-slate-100 px-6 py-4">
                    <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
                      {esVistaUsuarios ? "Usuarios registrados" : "Administradores"}
                    </h2>
                    <span className="shrink-0 text-xs text-slate-400">
                      {items.length} {esVistaUsuarios ? "usuario(s)" : "cuenta(s)"}
                    </span>
                  </div>

                  {loading ? (
                    <p className="px-6 py-10 text-center text-sm text-slate-500">Cargando…</p>
                  ) : items.length === 0 ? (
                    <p className="px-6 py-10 text-center text-sm text-slate-500">
                      {esVistaUsuarios
                        ? "Aún no hay usuarios registrados."
                        : "Aún no hay cuentas de administración."}
                    </p>
                  ) : (
                    <>
                      <div className="hidden overflow-x-auto md:block">
                        <table
                          className={`w-full text-left text-sm ${
                            esVistaUsuarios ? "min-w-[900px]" : ""
                          }`}
                        >
                          <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                            <tr>
                              <th className="whitespace-nowrap px-6 py-3 font-medium">
                                {esVistaUsuarios ? "Usuario" : "Administrador"}
                              </th>
                              <th className="whitespace-nowrap px-6 py-3 font-medium">Correo</th>
                              <th className="whitespace-nowrap px-6 py-3 font-medium">Registro</th>
                              <th className="whitespace-nowrap px-6 py-3 font-medium">
                                {esVistaUsuarios ? "Archivos recibidos" : "Rol"}
                              </th>
                              {esVistaUsuarios && (
                                <th className="whitespace-nowrap px-6 py-3 font-medium">Plan</th>
                              )}
                              {esVistaUsuarios && (
                                <th className="whitespace-nowrap px-6 py-3 font-medium">
                                  Perfiles
                                </th>
                              )}
                              {esVistaUsuarios && (
                                <th className="whitespace-nowrap px-6 py-3 font-medium">
                                  Acciones
                                </th>
                              )}
                            </tr>
                          </thead>
                          <tbody className="divide-y divide-slate-100">
                            {items.map((item, index) => {
                              const iniciaDia =
                                esVistaUsuarios &&
                                (index === 0 ||
                                  claveDia(item.creado_en) !==
                                    claveDia(items[index - 1].creado_en));
                              return (
                                <Fragment key={item.idusuario}>
                                  {iniciaDia && (
                                    <tr className="bg-slate-50/60">
                                      <td
                                        colSpan={7}
                                        className={`px-6 pb-2 pt-4 ${
                                          index === 0 ? "" : "border-t-2 border-violet-200"
                                        }`}
                                      >
                                        <div className="flex items-center gap-3">
                                          <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-violet-700">
                                            {etiquetaDia(item.creado_en)}
                                          </span>
                                          <span className="h-px flex-1 bg-violet-700" />
                                        </div>
                                      </td>
                                    </tr>
                                  )}
                                  <tr className="transition hover:bg-violet-50/50">
                                    <td className="px-6 py-4">
                                      <div className="flex min-w-0 items-center gap-3">
                                        <Avatar persona={item} />
                                        <span className="min-w-0 truncate font-medium text-slate-900">
                                          {nombreCompleto(item)}
                                        </span>
                                      </div>
                                    </td>
                                    <td className="max-w-[14rem] break-words px-6 py-4 text-slate-600">
                                      {item.correoregistro}
                                    </td>
                                    <td className="whitespace-nowrap px-6 py-4 text-slate-500">
                                      {formatFecha(item.creado_en)}
                                    </td>
                                    <td className="px-6 py-4">
                                      {esVistaUsuarios ? (
                                        <EstadoBadge enviado={item.archivos_completos} />
                                      ) : (
                                        <RolBadge rol={item.rol} />
                                      )}
                                    </td>
                                    {esVistaUsuarios && (
                                      <td className="px-6 py-4">
                                        {item.plan_adquirido_en ? (
                                          <div className="flex flex-col gap-1">
                                            <span className="whitespace-nowrap text-slate-600">
                                              {formatFechaHora(item.plan_adquirido_en)}
                                            </span>
                                            <span className="w-fit rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700">
                                              {planLabel(item)}
                                            </span>
                                          </div>
                                        ) : (
                                          <span className="text-slate-400">—</span>
                                        )}
                                      </td>
                                    )}
                                    {esVistaUsuarios && (
                                      <td className="px-6 py-4">
                                        {item.archivos_completos ? (
                                          <ToggleSwitch
                                            checked={Boolean(item.perfiles_habilitado)}
                                            onChange={() => handleTogglePerfiles(item)}
                                            disabled={togglingId === item.idusuario}
                                            label={`Documentación & Perfiles para ${item.correoregistro}`}
                                          />
                                        ) : (
                                          <span className="text-slate-400">—</span>
                                        )}
                                      </td>
                                    )}
                                    {esVistaUsuarios && (
                                      <td className="px-6 py-4">
                                        <button
                                          type="button"
                                          onClick={() => handleEliminarUsuario(item)}
                                          disabled={deletingId === item.idusuario}
                                          className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                                        >
                                          {deletingId === item.idusuario
                                            ? "Eliminando…"
                                            : "Eliminar"}
                                        </button>
                                      </td>
                                    )}
                                  </tr>
                                </Fragment>
                              );
                            })}
                          </tbody>
                        </table>
                      </div>

                      <ul className="divide-y divide-slate-100 md:hidden">
                        {items.map((item, index) => {
                          const iniciaDia =
                            esVistaUsuarios &&
                            (index === 0 ||
                              claveDia(item.creado_en) !== claveDia(items[index - 1].creado_en));
                          return (
                            <li key={item.idusuario} className="flex flex-col gap-3 px-6 py-4">
                              {iniciaDia && (
                                <div className="flex items-center gap-3">
                                  <span className="whitespace-nowrap text-xs font-semibold uppercase tracking-wider text-violet-700">
                                    {etiquetaDia(item.creado_en)}
                                  </span>
                                  <span className="h-px flex-1 bg-violet-700" />
                                </div>
                              )}
                              <div className="flex min-w-0 items-center gap-3">
                                <Avatar persona={item} />
                                <div className="min-w-0">
                                  <p className="truncate text-sm font-semibold text-slate-900">
                                    {nombreCompleto(item)}
                                  </p>
                                  <p className="truncate text-xs text-slate-500">
                                    {item.correoregistro}
                                  </p>
                                </div>
                              </div>
                              <div className="flex flex-wrap items-center gap-2 text-xs text-slate-500">
                                {esVistaUsuarios ? (
                                  <EstadoBadge enviado={item.archivos_completos} />
                                ) : (
                                  <RolBadge rol={item.rol} />
                                )}
                                <span>· Registro: {formatFecha(item.creado_en)}</span>
                              </div>
                              {esVistaUsuarios && (
                                <p className="text-xs text-slate-500">
                                  {item.plan_adquirido_en ? (
                                    <>
                                      Plan: {planLabel(item)} ·{" "}
                                      {formatFechaHora(item.plan_adquirido_en)}
                                    </>
                                  ) : (
                                    "Plan: sin compras"
                                  )}
                                </p>
                              )}
                              {esVistaUsuarios && item.archivos_completos && (
                                <div className="flex items-center justify-between gap-2">
                                  <span className="text-xs text-slate-500">
                                    Documentación & Perfiles
                                  </span>
                                  <ToggleSwitch
                                    checked={Boolean(item.perfiles_habilitado)}
                                    onChange={() => handleTogglePerfiles(item)}
                                    disabled={togglingId === item.idusuario}
                                    label={`Documentación & Perfiles para ${item.correoregistro}`}
                                  />
                                </div>
                              )}
                              {esVistaUsuarios && (
                                <button
                                  type="button"
                                  onClick={() => handleEliminarUsuario(item)}
                                  disabled={deletingId === item.idusuario}
                                  className="self-start rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                                >
                                  {deletingId === item.idusuario ? "Eliminando…" : "Eliminar"}
                                </button>
                              )}
                            </li>
                          );
                        })}
                      </ul>
                    </>
                  )}
                </section>
              )}
            </div>
          </main>
        </div>
      </div>
    </div>
  );
}

export default AdminDashboard;
