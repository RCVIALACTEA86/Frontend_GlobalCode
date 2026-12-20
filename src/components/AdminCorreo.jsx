import { useEffect, useState } from "react";
import PasswordField from "./PasswordField";
import {
  listarConfigCorreoRequest,
  crearConfigCorreoRequest,
  actualizarConfigCorreoRequest,
  eliminarConfigCorreoRequest,
  marcarConfigPredeterminadaRequest,
  probarConexionCorreoRequest,
} from "../api/admin";
import { useNotify } from "../context/useNotify";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder-slate-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 sm:text-sm";
const labelClass = "mb-1 block text-xs font-medium text-slate-500";
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

const FORM_INICIAL = {
  activo: true,
  host: "",
  puerto: "465",
  seguro: true,
  usuario: "",
  password: "",
  remitente_nombre: "",
  remitente_correo: "",
};

function formatFechaHora(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("es", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

const mensajeEstilos = {
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-800",
  error: "bg-rose-50 text-rose-600",
};

function Mensaje({ mensaje }) {
  if (!mensaje) return null;
  return (
    <p
      className={`mt-4 rounded-lg px-3 py-2 text-sm ${mensajeEstilos[mensaje.type] ?? mensajeEstilos.error}`}
    >
      {mensaje.text}
    </p>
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

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function ConfigModal({ title, subtitle, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-[75] overflow-y-auto bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="config-correo-modal-title"
      onClick={onClose}
    >
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="config-correo-modal-title" className="text-lg font-bold text-violet-950">
                {title}
              </h2>
              {subtitle && <p className="mt-1 text-sm text-slate-500">{subtitle}</p>}
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar"
              className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
            >
              <CloseIcon />
            </button>
          </div>
          {children}
        </div>
      </div>
    </div>
  );
}

function AdminCorreo() {
  const { notify } = useNotify();
  const [configs, setConfigs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  const [form, setForm] = useState(null);
  const [formMsg, setFormMsg] = useState(null);
  const [saving, setSaving] = useState(false);
  const [testingId, setTestingId] = useState(null);
  const [predeterminandoId, setPredeterminandoId] = useState(null);
  const [eliminandoId, setEliminandoId] = useState(null);

  const cargarConfigs = async () => {
    const res = await listarConfigCorreoRequest();
    const data = Array.isArray(res.data) ? res.data : [];
    setConfigs(data);
    return data;
  };

  useEffect(() => {
    let active = true;
    listarConfigCorreoRequest()
      .then((res) => {
        if (active) setConfigs(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (active) {
          setMsg({
            type: "error",
            text: err.response?.data?.message || "No se pudo cargar la configuración de correo",
          });
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const setCampo = (campo, valor) => {
    setForm((prev) => (prev ? { ...prev, [campo]: valor } : prev));
  };

  const abrirCrear = () => {
    setMsg(null);
    setFormMsg(null);
    setForm({
      mode: "create",
      id: null,
      ...FORM_INICIAL,
      tienePassword: false,
      actualizado_en: null,
    });
  };

  const abrirEditar = (config) => {
    setMsg(null);
    setFormMsg(null);
    setForm({
      mode: "edit",
      id: config.id,
      activo: config.activo !== false,
      host: config.host || "",
      puerto: String(config.puerto || 465),
      seguro: config.seguro !== false,
      usuario: config.usuario || "",
      password: "",
      remitente_nombre: config.remitente_nombre || "",
      remitente_correo: config.remitente_correo || "",
      tienePassword: Boolean(config.tienePassword),
      actualizado_en: config.actualizado_en || null,
    });
  };

  const cerrarForm = () => {
    setForm(null);
    setFormMsg(null);
  };

  const handleSeguridad = (event) => {
    const esSsl = event.target.value === "ssl";
    setForm((prev) => {
      if (!prev) return prev;
      const esPuertoEstandar = !prev.puerto || prev.puerto === "465" || prev.puerto === "587";
      return {
        ...prev,
        seguro: esSsl,
        puerto: esPuertoEstandar ? (esSsl ? "465" : "587") : prev.puerto,
      };
    });
  };

  const handleGuardar = async (event) => {
    event.preventDefault();
    if (!form) return;
    setFormMsg(null);

    const host = form.host.trim();
    const usuario = form.usuario.trim();
    const puertoNumero = Number(form.puerto);
    const remitente_correo = form.remitente_correo.trim();

    if (!host) {
      setFormMsg({
        type: "error",
        text: "El servidor SMTP es requerido (p. ej. mail.tudominio.com)",
      });
      return;
    }
    if (!Number.isInteger(puertoNumero) || puertoNumero < 1 || puertoNumero > 65535) {
      setFormMsg({ type: "error", text: "El puerto debe ser un número entre 1 y 65535" });
      return;
    }
    if (!emailRegex.test(usuario)) {
      setFormMsg({ type: "error", text: "Ingresa un correo de usuario válido" });
      return;
    }
    if (!form.password && !(form.mode === "edit" && form.tienePassword)) {
      setFormMsg({ type: "error", text: "La contraseña del correo es requerida" });
      return;
    }
    if (remitente_correo && !emailRegex.test(remitente_correo)) {
      setFormMsg({ type: "error", text: "El correo del remitente no es válido" });
      return;
    }

    setSaving(true);
    try {
      const payload = {
        activo: form.activo,
        host,
        puerto: puertoNumero,
        seguro: form.seguro,
        usuario,
        password: form.password,
        remitente_nombre: form.remitente_nombre.trim(),
        remitente_correo,
      };

      if (form.mode === "edit") {
        await actualizarConfigCorreoRequest(form.id, payload);
      } else {
        await crearConfigCorreoRequest(payload);
      }
      await cargarConfigs();
      setForm(null);
      setFormMsg(null);
      notify({
        message:
          form.mode === "edit"
            ? "Configuración de correo actualizada correctamente."
            : "Configuración de correo guardada correctamente.",
      });
    } catch (err) {
      setFormMsg({
        type: "error",
        text: err.response?.data?.message || "No se pudo guardar la configuración de correo",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleProbar = async (config) => {
    setMsg(null);
    setTestingId(config.id);
    try {
      const res = await probarConexionCorreoRequest(config.id);
      setMsg({
        type: "success",
        text: `${config.usuario}: ${res.data?.message || "Conexión SMTP verificada correctamente."}`,
      });
    } catch (err) {
      const data = err.response?.data;
      const detalle = data?.detail ? ` (${data.detail})` : "";
      setMsg({
        type: "error",
        text: `${config.usuario}: ${data?.message || "No se pudo conectar con el servidor SMTP"}${detalle}`,
      });
    } finally {
      setTestingId(null);
    }
  };

  const handlePredeterminar = async (config) => {
    setMsg(null);
    setPredeterminandoId(config.id);
    try {
      await marcarConfigPredeterminadaRequest(config.id);
      await cargarConfigs();
      notify({ message: `${config.usuario} es ahora el correo predeterminado.` });
    } catch (err) {
      setMsg({
        type: "error",
        text: err.response?.data?.message || "No se pudo marcar como correo predeterminado",
      });
    } finally {
      setPredeterminandoId(null);
    }
  };

  const handleEliminar = async (config) => {
    if (!window.confirm(`¿Eliminar la configuración de correo "${config.usuario}"?`)) return;

    setMsg(null);
    setEliminandoId(config.id);
    try {
      await eliminarConfigCorreoRequest(config.id);
      await cargarConfigs();
      notify({ message: "Configuración de correo eliminada." });
    } catch (err) {
      setMsg({
        type: "error",
        text: err.response?.data?.message || "No se pudo eliminar la configuración de correo",
      });
    } finally {
      setEliminandoId(null);
    }
  };

  const accionesConfig = (config) => (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => abrirEditar(config)}
        className="rounded-lg border border-violet-200 px-3 py-1.5 text-xs font-medium text-violet-700 transition hover:bg-violet-50"
      >
        Editar
      </button>
      <button
        type="button"
        onClick={() => handleProbar(config)}
        disabled={testingId === config.id || !config.configurado}
        className="rounded-lg border border-violet-300 bg-violet-50 px-3 py-1.5 text-xs font-medium text-violet-700 transition hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {testingId === config.id ? "Probando…" : "Probar"}
      </button>
      {!config.predeterminado && (
        <button
          type="button"
          onClick={() => handlePredeterminar(config)}
          disabled={predeterminandoId === config.id}
          className="rounded-lg border border-emerald-200 px-3 py-1.5 text-xs font-medium text-emerald-700 transition hover:bg-emerald-50 disabled:cursor-not-allowed disabled:opacity-60"
        >
          {predeterminandoId === config.id ? "Marcando…" : "Predeterminar"}
        </button>
      )}
      <button
        type="button"
        onClick={() => handleEliminar(config)}
        disabled={eliminandoId === config.id}
        className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {eliminandoId === config.id ? "Eliminando…" : "Eliminar"}
      </button>
    </div>
  );

  if (loading) {
    return (
      <p className="rounded-2xl bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
        Cargando configuración de correo…
      </p>
    );
  }

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-violet-950">
            Correo saliente (dominio con cPanel)
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Configura uno o más correos personalizados de tu dominio (cPanel) para enviar correos
            automáticos desde la plataforma.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:ml-auto sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={abrirCrear}
            className="inline-flex w-full shrink-0 items-center justify-center rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800 sm:w-auto"
          >
            Nuevo correo
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-violet-50 px-4 py-3 text-xs text-violet-900 sm:text-sm">
        Puedes registrar varias cuentas de correo. Datos típicos de cPanel: servidor{" "}
        <span className="font-mono">mail.tudominio.com</span>, puerto{" "}
        <span className="font-mono">465</span> con SSL/TLS o{" "}
        <span className="font-mono">587</span> con STARTTLS. El usuario es el correo completo (p.
        ej. <span className="font-mono">ventas@tudominio.com</span>). La cuenta marcada como
        predeterminada se usará para los envíos automáticos.
      </div>

      <Mensaje mensaje={msg} />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Correos configurados
        </h3>
        <span className="shrink-0 text-xs text-slate-400">
          {configs.length} {configs.length === 1 ? "cuenta" : "cuentas"}
        </span>
      </div>

      {configs.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-slate-200 px-6 py-10 text-center text-sm text-slate-500">
          Aún no hay correos configurados.
        </p>
      ) : (
        <>
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Correo</th>
                  <th className="px-4 py-3 font-medium">Servidor</th>
                  <th className="px-4 py-3 font-medium">Estado</th>
                  <th className="px-4 py-3 font-medium">Actualización</th>
                  <th className="px-4 py-3 font-medium">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {configs.map((config) => (
                  <tr key={config.id} className="transition hover:bg-violet-50/50">
                    <td className="px-4 py-3">
                      <p className="break-words font-medium text-slate-900">{config.usuario}</p>
                      {config.remitente_correo && config.remitente_correo !== config.usuario && (
                        <p className="break-words text-xs text-slate-500">
                          Remitente: {config.remitente_correo}
                        </p>
                      )}
                      {config.remitente_nombre && (
                        <p className="break-words text-xs text-slate-400">
                          {config.remitente_nombre}
                        </p>
                      )}
                    </td>
                    <td className="px-4 py-3">
                      <p className="break-words font-mono text-xs text-slate-700">{config.host}</p>
                      <p className="text-xs text-slate-500">
                        {config.puerto} · {config.seguro ? "SSL/TLS" : "STARTTLS"}
                      </p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                            config.activo
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-slate-100 text-slate-600"
                          }`}
                        >
                          {config.activo ? "Activo" : "Inactivo"}
                        </span>
                        {config.predeterminado && (
                          <span className="inline-flex items-center rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-medium text-violet-700">
                            Predeterminada
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {formatFechaHora(config.actualizado_en)}
                    </td>
                    <td className="px-4 py-3">{accionesConfig(config)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-4 divide-y divide-slate-100 md:hidden">
            {configs.map((config) => (
              <li key={config.id} className="flex flex-col gap-2 py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="min-w-0 break-words text-sm font-medium text-slate-900">
                    {config.usuario}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                        config.activo
                          ? "bg-emerald-50 text-emerald-700"
                          : "bg-slate-100 text-slate-600"
                      }`}
                    >
                      {config.activo ? "Activo" : "Inactivo"}
                    </span>
                    {config.predeterminado && (
                      <span className="inline-flex items-center rounded-full bg-violet-100 px-2.5 py-0.5 text-[11px] font-medium text-violet-700">
                        Predeterminada
                      </span>
                    )}
                  </div>
                </div>
                <p className="break-words font-mono text-xs text-slate-600">{config.host}</p>
                <p className="text-xs text-slate-500">
                  {config.puerto} · {config.seguro ? "SSL/TLS" : "STARTTLS"}
                </p>
                {config.remitente_correo && config.remitente_correo !== config.usuario && (
                  <p className="break-words text-xs text-slate-500">
                    Remitente: {config.remitente_correo}
                  </p>
                )}
                <p className="text-xs text-slate-400">
                  Actualización: {formatFechaHora(config.actualizado_en)}
                </p>
                {accionesConfig(config)}
              </li>
            ))}
          </ul>
        </>
      )}

      {form && (
        <ConfigModal
          title={form.mode === "edit" ? "Editar configuración de correo" : "Nuevo correo saliente"}
          subtitle={
            form.mode === "edit"
              ? "Actualiza los datos del correo seleccionado."
              : "Registra una cuenta de correo para los envíos desde la plataforma."
          }
          onClose={cerrarForm}
        >
          <Mensaje mensaje={formMsg} />

          <form onSubmit={handleGuardar} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div className="flex items-center justify-between gap-3 rounded-lg border border-slate-200 px-4 py-2.5 sm:col-span-2">
              <div>
                <p className="text-sm font-medium text-slate-700">Correo activo</p>
                <p className="text-xs text-slate-500">
                  Habilita el uso de esta configuración para los envíos automáticos.
                </p>
              </div>
              <ToggleSwitch
                checked={form.activo}
                onChange={() => setCampo("activo", !form.activo)}
                disabled={saving}
                label="Correo saliente activo"
              />
            </div>

            <div>
              <label htmlFor="correo-host" className={labelClass}>
                Servidor SMTP
              </label>
              <input
                id="correo-host"
                name="host"
                type="text"
                placeholder="mail.tudominio.com"
                autoComplete="off"
                className={inputClass}
                value={form.host}
                onChange={(event) => setCampo("host", event.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="correo-puerto" className={labelClass}>
                Puerto
              </label>
              <input
                id="correo-puerto"
                name="puerto"
                type="number"
                min={1}
                max={65535}
                placeholder="465"
                className={inputClass}
                value={form.puerto}
                onChange={(event) => setCampo("puerto", event.target.value)}
                required
              />
            </div>
            <div>
              <label htmlFor="correo-seguridad" className={labelClass}>
                Seguridad
              </label>
              <select
                id="correo-seguridad"
                name="seguridad"
                className={inputClass}
                value={form.seguro ? "ssl" : "starttls"}
                onChange={handleSeguridad}
              >
                <option value="ssl">SSL/TLS (puerto 465)</option>
                <option value="starttls">STARTTLS (puerto 587)</option>
              </select>
            </div>
            <div>
              <label htmlFor="correo-usuario" className={labelClass}>
                Usuario (correo completo)
              </label>
              <input
                id="correo-usuario"
                name="usuario"
                type="email"
                placeholder="ventas@tudominio.com"
                autoComplete="off"
                className={inputClass}
                value={form.usuario}
                onChange={(event) => setCampo("usuario", event.target.value)}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="correo-password" className={labelClass}>
                Contraseña
              </label>
              <PasswordField
                id="correo-password"
                name="password"
                placeholder={
                  form.mode === "edit" && form.tienePassword
                    ? "Dejar en blanco para conservar la contraseña actual"
                    : "Contraseña del correo de cPanel"
                }
                autoComplete="new-password"
                required={false}
                value={form.password}
                onChange={(event) => setCampo("password", event.target.value)}
              />
              {form.mode === "edit" && form.tienePassword && (
                <p className="mt-1 text-xs text-slate-400">
                  La contraseña está guardada de forma cifrada y no se muestra por seguridad.
                </p>
              )}
            </div>
            <div>
              <label htmlFor="correo-remitente-nombre" className={labelClass}>
                Nombre del remitente
              </label>
              <input
                id="correo-remitente-nombre"
                name="remitente_nombre"
                type="text"
                placeholder="CodeGlobal"
                autoComplete="off"
                className={inputClass}
                value={form.remitente_nombre}
                onChange={(event) => setCampo("remitente_nombre", event.target.value)}
              />
            </div>
            <div>
              <label htmlFor="correo-remitente-correo" className={labelClass}>
                Correo del remitente (opcional)
              </label>
              <input
                id="correo-remitente-correo"
                name="remitente_correo"
                type="email"
                placeholder="ventas@tudominio.com"
                autoComplete="off"
                className={inputClass}
                value={form.remitente_correo}
                onChange={(event) => setCampo("remitente_correo", event.target.value)}
              />
            </div>

            <div className="flex flex-col-reverse gap-3 sm:col-span-2 sm:flex-row">
              <button
                type="button"
                onClick={cerrarForm}
                disabled={saving}
                className="w-full rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-1"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={saving}
                className="w-full rounded-lg bg-violet-700 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60 sm:flex-1"
              >
                {saving
                  ? "Guardando…"
                  : form.mode === "edit"
                    ? "Guardar cambios"
                    : "Guardar configuración"}
              </button>
            </div>

            <p className="text-xs text-slate-400 sm:col-span-2">
              La prueba de conexión usa la configuración guardada. Guarda los cambios antes de
              probar.
              {form.actualizado_en && (
                <> Última actualización: {formatFechaHora(form.actualizado_en)}.</>
              )}
            </p>
          </form>
        </ConfigModal>
      )}
    </section>
  );
}

export default AdminCorreo;
