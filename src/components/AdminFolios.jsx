import { useEffect, useState } from "react";
import {
  listarFoliosEmpresasRequest,
  crearFolioEmpresaRequest,
  eliminarFolioEmpresaRequest,
  listarFoliosAccesosRequest,
  crearFolioAccesoRequest,
  eliminarFolioAccesoRequest,
} from "../api/admin";
import { useNotify } from "../context/useNotify";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder-slate-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 sm:text-sm";
const labelClass = "mb-1 block text-xs font-medium text-slate-500";
const folioInputClass = `${inputClass} uppercase tracking-[0.12em]`;

function formatFecha(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("es", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function Mensaje({ mensaje }) {
  if (!mensaje) return null;
  return (
    <p
      className={`mt-4 rounded-lg px-3 py-2 text-sm ${
        mensaje.type === "success" ? "bg-emerald-50 text-emerald-700" : "bg-rose-50 text-rose-600"
      }`}
    >
      {mensaje.text}
    </p>
  );
}

function EstatusBadge({ estatus }) {
  const activo =
    String(estatus ?? "")
      .trim()
      .toLowerCase() === "activo";
  return (
    <span
      className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
        activo ? "bg-emerald-50 text-emerald-700" : "bg-slate-100 text-slate-600"
      }`}
    >
      {estatus}
    </span>
  );
}

function AdminFolios() {
  const [empresas, setEmpresas] = useState([]);
  const [accesos, setAccesos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [empresaMsg, setEmpresaMsg] = useState(null);
  const [accesoMsg, setAccesoMsg] = useState(null);
  const [creandoEmpresa, setCreandoEmpresa] = useState(false);
  const [creandoAcceso, setCreandoAcceso] = useState(false);
  const [eliminando, setEliminando] = useState(null);
  const { notify } = useNotify();

  const cargarTodo = async () => {
    const [empresasRes, accesosRes] = await Promise.all([
      listarFoliosEmpresasRequest(),
      listarFoliosAccesosRequest(),
    ]);
    setEmpresas(Array.isArray(empresasRes.data) ? empresasRes.data : []);
    setAccesos(Array.isArray(accesosRes.data) ? accesosRes.data : []);
  };

  useEffect(() => {
    let active = true;
    Promise.all([listarFoliosEmpresasRequest(), listarFoliosAccesosRequest()])
      .then(([empresasRes, accesosRes]) => {
        if (!active) return;
        setEmpresas(Array.isArray(empresasRes.data) ? empresasRes.data : []);
        setAccesos(Array.isArray(accesosRes.data) ? accesosRes.data : []);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "No se pudieron cargar los folios");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, []);

  const handleCrearEmpresa = async (event) => {
    event.preventDefault();
    setEmpresaMsg(null);

    const form = new FormData(event.target);
    const folio = String(form.get("folio") ?? "")
      .trim()
      .toUpperCase();
    const nombre_empresa = String(form.get("nombre_empresa") ?? "").trim();
    const tipo_empresa = String(form.get("tipo_empresa") ?? "").trim();
    const estatus = String(form.get("estatus") ?? "activo").trim() || "activo";

    if (folio.length !== 12) {
      setEmpresaMsg({
        type: "error",
        text: "El folio debe tener 12 caracteres (letras mayúsculas y números)",
      });
      return;
    }
    if (!nombre_empresa || !tipo_empresa) {
      setEmpresaMsg({ type: "error", text: "Completa el nombre y el tipo de empresa" });
      return;
    }

    setCreandoEmpresa(true);
    try {
      await crearFolioEmpresaRequest({ folio, nombre_empresa, tipo_empresa, estatus });
      event.target.reset();
      setEmpresaMsg(null);
      notify({ message: "Folio de empresa creado correctamente." });
      await cargarTodo();
    } catch (err) {
      setEmpresaMsg({
        type: "error",
        text: err.response?.data?.message || "No se pudo crear el folio de empresa",
      });
    } finally {
      setCreandoEmpresa(false);
    }
  };

  const handleCrearAcceso = async (event) => {
    event.preventDefault();
    setAccesoMsg(null);

    const form = new FormData(event.target);
    const folio = String(form.get("folio") ?? "")
      .trim()
      .toUpperCase();
    const nombres_aspirante = String(form.get("nombres_aspirante") ?? "").trim();
    const apellidos_aspirante = String(form.get("apellidos_aspirante") ?? "").trim();
    const estatus = String(form.get("estatus") ?? "activo").trim() || "activo";

    if (folio.length !== 12) {
      setAccesoMsg({
        type: "error",
        text: "El folio debe tener 12 caracteres (letras mayúsculas y números)",
      });
      return;
    }
    if (!nombres_aspirante || !apellidos_aspirante) {
      setAccesoMsg({ type: "error", text: "Completa el nombre y los apellidos del aspirante" });
      return;
    }

    setCreandoAcceso(true);
    try {
      await crearFolioAccesoRequest({
        nombres_aspirante,
        apellidos_aspirante,
        folio,
        estatus,
      });
      event.target.reset();
      setAccesoMsg(null);
      notify({ message: "Folio de acceso creado correctamente." });
      await cargarTodo();
    } catch (err) {
      setAccesoMsg({
        type: "error",
        text: err.response?.data?.message || "No se pudo crear el folio de acceso",
      });
    } finally {
      setCreandoAcceso(false);
    }
  };

  const handleEliminarEmpresa = async (empresa) => {
    if (!window.confirm(`¿Eliminar el folio de empresa "${empresa.folio}"?`)) return;

    setEmpresaMsg(null);
    setEliminando(`empresa-${empresa.folio}`);
    try {
      await eliminarFolioEmpresaRequest(empresa.folio);
      setEmpresaMsg(null);
      notify({ message: "Folio de empresa eliminado." });
      await cargarTodo();
    } catch (err) {
      setEmpresaMsg({
        type: "error",
        text: err.response?.data?.message || "No se pudo eliminar el folio de empresa",
      });
    } finally {
      setEliminando(null);
    }
  };

  const handleEliminarAcceso = async (acceso) => {
    if (!window.confirm(`¿Eliminar el folio de acceso "${acceso.folio}"?`)) return;

    setAccesoMsg(null);
    setEliminando(`acceso-${acceso.id}`);
    try {
      await eliminarFolioAccesoRequest(acceso.id);
      setAccesoMsg(null);
      notify({ message: "Folio de acceso eliminado." });
      await cargarTodo();
    } catch (err) {
      setAccesoMsg({
        type: "error",
        text: err.response?.data?.message || "No se pudo eliminar el folio de acceso",
      });
    } finally {
      setEliminando(null);
    }
  };

  if (loading) {
    return (
      <p className="rounded-2xl bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
        Cargando folios…
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {error && <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</p>}

      {/* Folios de Empresa */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <h2 className="text-lg font-bold text-violet-950">Folios de Empresa</h2>
        <p className="mt-1 text-sm text-slate-500">
          Registra las empresas cuyo folio se valida al enviar la petición de Test.
        </p>

        <Mensaje mensaje={empresaMsg} />

        <form
          onSubmit={handleCrearEmpresa}
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label htmlFor="empresa-folio" className={labelClass}>
              Folio
            </label>
            <input
              id="empresa-folio"
              name="folio"
              type="text"
              maxLength={12}
              placeholder="12 caracteres"
              autoComplete="off"
              className={folioInputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="empresa-nombre" className={labelClass}>
              Nombre de la empresa
            </label>
            <input
              id="empresa-nombre"
              name="nombre_empresa"
              type="text"
              placeholder="Servicios Etronic"
              autoComplete="off"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="empresa-tipo" className={labelClass}>
              Tipo de empresa
            </label>
            <input
              id="empresa-tipo"
              name="tipo_empresa"
              type="text"
              placeholder="Tecnologías Informáticas"
              autoComplete="off"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="empresa-estatus" className={labelClass}>
              Estatus
            </label>
            <select
              id="empresa-estatus"
              name="estatus"
              defaultValue="activo"
              className={inputClass}
            >
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <button
              type="submit"
              disabled={creandoEmpresa}
              className="w-full rounded-lg bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {creandoEmpresa ? "Creando…" : "Crear folio de empresa"}
            </button>
          </div>
        </form>

        <div className="mt-6 hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Folio</th>
                <th className="px-4 py-3 font-medium">Empresa</th>
                <th className="px-4 py-3 font-medium">Tipo</th>
                <th className="px-4 py-3 font-medium">Estatus</th>
                <th className="px-4 py-3 font-medium">Alta</th>
                <th className="px-4 py-3 font-medium">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {empresas.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Aún no hay folios de empresa registrados.
                  </td>
                </tr>
              ) : (
                empresas.map((empresa) => (
                  <tr key={empresa.folio} className="transition hover:bg-violet-50/50">
                    <td className="px-4 py-3 font-mono font-medium text-slate-900">
                      {empresa.folio}
                    </td>
                    <td className="px-4 py-3 text-slate-600">{empresa.nombre_empresa}</td>
                    <td className="px-4 py-3 text-slate-600">{empresa.tipo_empresa}</td>
                    <td className="px-4 py-3">
                      <EstatusBadge estatus={empresa.estatus} />
                    </td>
                    <td className="px-4 py-3 text-slate-500">{formatFecha(empresa.creado_en)}</td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleEliminarEmpresa(empresa)}
                        disabled={eliminando === `empresa-${empresa.folio}`}
                        className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {eliminando === `empresa-${empresa.folio}` ? "Eliminando…" : "Eliminar"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <ul className="mt-6 divide-y divide-slate-100 md:hidden">
          {empresas.length === 0 ? (
            <li className="py-8 text-center text-sm text-slate-500">
              Aún no hay folios de empresa registrados.
            </li>
          ) : (
            empresas.map((empresa) => (
              <li key={empresa.folio} className="flex flex-col gap-2 py-4">
                <div className="flex items-center justify-between gap-2">
                  <div className="flex min-w-0 items-center gap-2">
                    <span className="font-mono text-sm font-semibold text-slate-900">
                      {empresa.folio}
                    </span>
                    <EstatusBadge estatus={empresa.estatus} />
                  </div>
                  <button
                    type="button"
                    onClick={() => handleEliminarEmpresa(empresa)}
                    disabled={eliminando === `empresa-${empresa.folio}`}
                    className="shrink-0 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {eliminando === `empresa-${empresa.folio}` ? "Eliminando…" : "Eliminar"}
                  </button>
                </div>
                <p className="text-sm font-medium text-slate-700">{empresa.nombre_empresa}</p>
                <p className="text-xs text-slate-500">{empresa.tipo_empresa}</p>
                <p className="text-xs text-slate-400">Alta: {formatFecha(empresa.creado_en)}</p>
              </li>
            ))
          )}
        </ul>
      </section>

      {/* Folios de Acceso */}
      <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
        <h2 className="text-lg font-bold text-violet-950">Folios de Acceso</h2>
        <p className="mt-1 text-sm text-slate-500">
          Registra los aspirantes y su folio de acceso para validar la petición de Test.
        </p>

        <Mensaje mensaje={accesoMsg} />

        <form
          onSubmit={handleCrearAcceso}
          className="mt-6 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4"
        >
          <div>
            <label htmlFor="acceso-nombres" className={labelClass}>
              Nombre aspirante
            </label>
            <input
              id="acceso-nombres"
              name="nombres_aspirante"
              type="text"
              placeholder="Nombres"
              autoComplete="off"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="acceso-apellidos" className={labelClass}>
              Apellido aspirante
            </label>
            <input
              id="acceso-apellidos"
              name="apellidos_aspirante"
              type="text"
              placeholder="Apellidos"
              autoComplete="off"
              className={inputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="acceso-folio" className={labelClass}>
              Folio
            </label>
            <input
              id="acceso-folio"
              name="folio"
              type="text"
              maxLength={12}
              placeholder="12 caracteres"
              autoComplete="off"
              className={folioInputClass}
              required
            />
          </div>
          <div>
            <label htmlFor="acceso-estatus" className={labelClass}>
              Estatus
            </label>
            <select id="acceso-estatus" name="estatus" defaultValue="activo" className={inputClass}>
              <option value="activo">Activo</option>
              <option value="inactivo">Inactivo</option>
            </select>
          </div>
          <div className="sm:col-span-2 lg:col-span-4">
            <button
              type="submit"
              disabled={creandoAcceso}
              className="w-full rounded-lg bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
            >
              {creandoAcceso ? "Creando…" : "Crear folio de acceso"}
            </button>
          </div>
        </form>

        <div className="mt-6 hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Nombre</th>
                <th className="px-4 py-3 font-medium">Apellidos</th>
                <th className="px-4 py-3 font-medium">Folio</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Estatus</th>
                <th className="px-4 py-3 font-medium">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {accesos.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-4 py-8 text-center text-slate-500">
                    Aún no hay folios de acceso registrados.
                  </td>
                </tr>
              ) : (
                accesos.map((acceso) => (
                  <tr key={acceso.id} className="transition hover:bg-violet-50/50">
                    <td className="px-4 py-3 text-slate-900">{acceso.nombres_aspirante}</td>
                    <td className="px-4 py-3 text-slate-600">{acceso.apellidos_aspirante}</td>
                    <td className="px-4 py-3 font-mono font-medium text-slate-900">
                      {acceso.folio}
                    </td>
                    <td className="px-4 py-3 text-slate-500">{formatFecha(acceso.fecha)}</td>
                    <td className="px-4 py-3">
                      <span
                        className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                          String(acceso.estatus).toLowerCase() === "activo"
                            ? "bg-emerald-50 text-emerald-700"
                            : "bg-slate-100 text-slate-600"
                        }`}
                      >
                        {acceso.estatus}
                      </span>
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleEliminarAcceso(acceso)}
                        disabled={eliminando === `acceso-${acceso.id}`}
                        className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        {eliminando === `acceso-${acceso.id}` ? "Eliminando…" : "Eliminar"}
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>

        <ul className="mt-6 divide-y divide-slate-100 md:hidden">
          {accesos.length === 0 ? (
            <li className="py-8 text-center text-sm text-slate-500">
              Aún no hay folios de acceso registrados.
            </li>
          ) : (
            accesos.map((acceso) => (
              <li key={acceso.id} className="flex flex-col gap-2 py-4">
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-sm font-semibold text-slate-900">
                    {acceso.folio}
                  </span>
                  <span
                    className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${
                      String(acceso.estatus).toLowerCase() === "activo"
                        ? "bg-emerald-50 text-emerald-700"
                        : "bg-slate-100 text-slate-600"
                    }`}
                  >
                    {acceso.estatus}
                  </span>
                </div>
                <p className="text-sm font-medium text-slate-700">
                  {acceso.nombres_aspirante} {acceso.apellidos_aspirante}
                </p>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-400">Fecha: {formatFecha(acceso.fecha)}</span>
                  <button
                    type="button"
                    onClick={() => handleEliminarAcceso(acceso)}
                    disabled={eliminando === `acceso-${acceso.id}`}
                    className="shrink-0 rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                  >
                    {eliminando === `acceso-${acceso.id}` ? "Eliminando…" : "Eliminar"}
                  </button>
                </div>
              </li>
            ))
          )}
        </ul>
      </section>
    </div>
  );
}

export default AdminFolios;
