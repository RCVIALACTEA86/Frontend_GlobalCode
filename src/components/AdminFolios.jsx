import { useEffect, useRef, useState } from "react";
import {
  listarUsuariosRequest,
  listarFoliosEmpresasRequest,
  crearFolioEmpresaRequest,
  actualizarFolioEmpresaRequest,
  eliminarFolioEmpresaRequest,
  listarFoliosAccesosRequest,
  crearFolioAccesoRequest,
  actualizarFolioAccesoRequest,
  eliminarFolioAccesoRequest,
} from "../api/admin";
import { useNotify } from "../context/useNotify";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder-slate-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 sm:text-sm";
const labelClass = "mb-1 block text-xs font-medium text-slate-500";
const folioInputClass = `${inputClass} uppercase tracking-[0.12em]`;
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function formatFecha(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("es", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

const LETRAS_FOLIO = "ABCDEFGHIJKLMNOPQRSTUVWXYZ";
const NUMEROS_FOLIO = "0123456789";
const ALFANUM_FOLIO = LETRAS_FOLIO + NUMEROS_FOLIO;

function enteroAleatorio(max) {
  const valores = new Uint32Array(1);
  if (typeof crypto !== "undefined" && crypto.getRandomValues) {
    crypto.getRandomValues(valores);
  } else {
    valores[0] = Math.floor(Math.random() * 4294967296);
  }
  return valores[0] % max;
}

function caracterAleatorio(alfabeto) {
  return alfabeto[enteroAleatorio(alfabeto.length)];
}

function generarFolio() {
  const chars = [caracterAleatorio(LETRAS_FOLIO), caracterAleatorio(NUMEROS_FOLIO)];
  while (chars.length < 12) {
    chars.push(caracterAleatorio(ALFANUM_FOLIO));
  }
  for (let i = chars.length - 1; i > 0; i -= 1) {
    const j = enteroAleatorio(i + 1);
    [chars[i], chars[j]] = [chars[j], chars[i]];
  }
  return chars.join("");
}

function generarFolioUnico(existentes) {
  const usados = new Set(existentes);
  let folio = generarFolio();
  let intentos = 0;
  while (usados.has(folio) && intentos < 1000) {
    folio = generarFolio();
    intentos += 1;
  }
  return folio;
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

function FormModal({ title, subtitle, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-[75] overflow-y-auto bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="form-modal-title"
      onClick={onClose}
    >
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          className="w-full max-w-lg rounded-3xl bg-white p-6 shadow-2xl sm:p-8"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="form-modal-title" className="text-lg font-bold text-violet-950">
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

function AdminFolios() {
  const [empresas, setEmpresas] = useState([]);
  const [accesos, setAccesos] = useState([]);
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const [empresaMsg, setEmpresaMsg] = useState(null);
  const [accesoMsg, setAccesoMsg] = useState(null);
  const [creandoEmpresa, setCreandoEmpresa] = useState(false);
  const [creandoAcceso, setCreandoAcceso] = useState(false);
  const [eliminando, setEliminando] = useState(null);
  const [empresaForm, setEmpresaForm] = useState(null);
  const [accesoForm, setAccesoForm] = useState(null);
  const [folioAcceso, setFolioAcceso] = useState("");
  const folioEmpresaRef = useRef(null);
  const nombresAccesoRef = useRef(null);
  const apellidosAccesoRef = useRef(null);
  const correoAccesoRef = useRef(null);
  const { notify } = useNotify();

  const foliosExistentes = () => [
    ...empresas.map((empresa) => empresa.folio),
    ...accesos.map((acceso) => acceso.folio),
  ];

  const accesoExistentePorCorreo = (correo, excluirId = null) => {
    const objetivo = String(correo ?? "")
      .trim()
      .toLowerCase();
    if (!objetivo) return null;
    return (
      accesos.find(
        (acceso) =>
          acceso.correo_aspirante &&
          String(acceso.correo_aspirante).trim().toLowerCase() === objetivo &&
          (excluirId == null || acceso.id !== excluirId),
      ) || null
    );
  };

  const generarFolioEmpresa = () => {
    if (folioEmpresaRef.current) {
      folioEmpresaRef.current.value = generarFolioUnico(foliosExistentes());
    }
  };

  const generarFolioAcceso = () => {
    setFolioAcceso(generarFolioUnico(foliosExistentes()));
  };

  const handleSeleccionarAspirante = (event) => {
    const id = event.target.value;
    const usuario = usuarios.find((item) => String(item.idusuario) === id);
    if (!usuario) return;
    if (nombresAccesoRef.current) nombresAccesoRef.current.value = usuario.nombres || "";
    if (apellidosAccesoRef.current) apellidosAccesoRef.current.value = usuario.apellidos || "";
    if (correoAccesoRef.current) correoAccesoRef.current.value = usuario.correoregistro || "";

    const excluirId = accesoForm?.mode === "edit" ? accesoForm.data.id : null;
    const existente = accesoExistentePorCorreo(usuario.correoregistro, excluirId);
    if (existente) {
      setAccesoMsg({
        type: "warning",
        text: `El correo ${usuario.correoregistro} ya está asignado al folio ${String(existente.folio).trim()}. Un usuario solo puede tener un folio de acceso.`,
      });
    } else {
      setAccesoMsg(null);
    }
  };

  const abrirCrearEmpresa = () => {
    setEmpresaMsg(null);
    setEmpresaForm({ mode: "create", data: null });
  };

  const abrirEditarEmpresa = (empresa) => {
    setEmpresaMsg(null);
    setEmpresaForm({ mode: "edit", data: empresa });
  };

  const cerrarEmpresa = () => {
    setEmpresaForm(null);
    setEmpresaMsg(null);
  };

  const abrirCrearAcceso = () => {
    setAccesoMsg(null);
    setFolioAcceso("");
    setAccesoForm({ mode: "create", data: null });
  };

  const abrirEditarAcceso = (acceso) => {
    setAccesoMsg(null);
    setFolioAcceso(acceso.folio);
    setAccesoForm({ mode: "edit", data: acceso });
  };

  const cerrarAcceso = () => {
    setAccesoForm(null);
    setFolioAcceso("");
    setAccesoMsg(null);
  };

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
    Promise.all([
      listarFoliosEmpresasRequest(),
      listarFoliosAccesosRequest(),
      listarUsuariosRequest(),
    ])
      .then(([empresasRes, accesosRes, usuariosRes]) => {
        if (!active) return;
        setEmpresas(Array.isArray(empresasRes.data) ? empresasRes.data : []);
        setAccesos(Array.isArray(accesosRes.data) ? accesosRes.data : []);
        setUsuarios(Array.isArray(usuariosRes.data) ? usuariosRes.data : []);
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

  const handleGuardarEmpresa = async (event) => {
    event.preventDefault();
    setEmpresaMsg(null);
    const esEdicion = empresaForm?.mode === "edit";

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
      const payload = { folio, nombre_empresa, tipo_empresa, estatus };
      if (esEdicion) {
        await actualizarFolioEmpresaRequest(empresaForm.data.folio, payload);
      } else {
        await crearFolioEmpresaRequest(payload);
      }
      cerrarEmpresa();
      notify({
        message: esEdicion
          ? "Folio de empresa actualizado correctamente."
          : "Folio de empresa creado correctamente.",
      });
      await cargarTodo();
    } catch (err) {
      setEmpresaMsg({
        type: "error",
        text:
          err.response?.data?.message ||
          (esEdicion
            ? "No se pudo actualizar el folio de empresa"
            : "No se pudo crear el folio de empresa"),
      });
    } finally {
      setCreandoEmpresa(false);
    }
  };

  const handleGuardarAcceso = async (event) => {
    event.preventDefault();
    setAccesoMsg(null);
    const esEdicion = accesoForm?.mode === "edit";

    const form = new FormData(event.target);
    const folio = folioAcceso.trim().toUpperCase();
    const nombres_aspirante = String(form.get("nombres_aspirante") ?? "").trim();
    const apellidos_aspirante = String(form.get("apellidos_aspirante") ?? "").trim();
    const correo = String(form.get("correo") ?? "")
      .trim()
      .toLowerCase();
    const estatus = String(form.get("estatus") ?? "activo").trim() || "activo";

    if (!folio) {
      setAccesoMsg({
        type: "error",
        text: "Debes generar o ingresar el folio de acceso antes de crear.",
      });
      return;
    }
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
    if (!emailRegex.test(correo)) {
      setAccesoMsg({ type: "error", text: "Ingresa un correo válido para el aspirante" });
      return;
    }

    const accesoExistente = accesoExistentePorCorreo(correo, esEdicion ? accesoForm.data.id : null);
    if (accesoExistente) {
      setAccesoMsg({
        type: "warning",
        text: `El correo ${correo} ya está asignado al folio ${String(accesoExistente.folio).trim()}. Un usuario solo puede tener un folio de acceso.`,
      });
      return;
    }

    setCreandoAcceso(true);
    try {
      const payload = { nombres_aspirante, apellidos_aspirante, correo, folio, estatus };
      if (esEdicion) {
        await actualizarFolioAccesoRequest(accesoForm.data.id, payload);
      } else {
        await crearFolioAccesoRequest(payload);
      }
      cerrarAcceso();
      notify({
        message: esEdicion
          ? "Folio de acceso actualizado correctamente."
          : "Folio de acceso creado correctamente.",
      });
      await cargarTodo();
    } catch (err) {
      const data = err.response?.data;
      const esCorreoAsignado = data?.code === "CORREO_YA_ASIGNADO";
      setAccesoMsg({
        type: esCorreoAsignado ? "warning" : "error",
        text:
          data?.message ||
          (esEdicion
            ? "No se pudo actualizar el folio de acceso"
            : "No se pudo crear el folio de acceso"),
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
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-violet-950">Folios de Empresa</h2>
            <p className="mt-1 text-sm text-slate-500">
              Registra las empresas cuyo folio se valida al enviar la petición de Test.
            </p>
          </div>
          <button
            type="button"
            onClick={abrirCrearEmpresa}
            className="shrink-0 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800"
          >
            Crear Folio de Empresa
          </button>
        </div>

        <Mensaje mensaje={empresaMsg} />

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
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => abrirEditarEmpresa(empresa)}
                          className="rounded-lg border border-violet-200 px-3 py-1.5 text-xs font-medium text-violet-700 transition hover:bg-violet-50"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEliminarEmpresa(empresa)}
                          disabled={eliminando === `empresa-${empresa.folio}`}
                          className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {eliminando === `empresa-${empresa.folio}` ? "Eliminando…" : "Eliminar"}
                        </button>
                      </div>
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
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => abrirEditarEmpresa(empresa)}
                      className="rounded-lg border border-violet-200 px-3 py-1.5 text-xs font-medium text-violet-700 transition hover:bg-violet-50"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEliminarEmpresa(empresa)}
                      disabled={eliminando === `empresa-${empresa.folio}`}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {eliminando === `empresa-${empresa.folio}` ? "Eliminando…" : "Eliminar"}
                    </button>
                  </div>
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
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-violet-950">Folios de Acceso</h2>
            <p className="mt-1 text-sm text-slate-500">
              Registra los aspirantes y su folio de acceso para validar la petición de Test.
            </p>
          </div>
          <button
            type="button"
            onClick={abrirCrearAcceso}
            className="shrink-0 rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800"
          >
            Crear Folio de Acceso
          </button>
        </div>

        <Mensaje mensaje={accesoMsg} />

        <div className="mt-6 hidden overflow-x-auto md:block">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
              <tr>
                <th className="px-4 py-3 font-medium">Nombre</th>
                <th className="px-4 py-3 font-medium">Apellidos</th>
                <th className="px-4 py-3 font-medium">Correo</th>
                <th className="px-4 py-3 font-medium">Folio</th>
                <th className="px-4 py-3 font-medium">Fecha</th>
                <th className="px-4 py-3 font-medium">Estatus</th>
                <th className="px-4 py-3 font-medium">Acción</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {accesos.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-8 text-center text-slate-500">
                    Aún no hay folios de acceso registrados.
                  </td>
                </tr>
              ) : (
                accesos.map((acceso) => (
                  <tr key={acceso.id} className="transition hover:bg-violet-50/50">
                    <td className="px-4 py-3 text-slate-900">{acceso.nombres_aspirante}</td>
                    <td className="px-4 py-3 text-slate-600">{acceso.apellidos_aspirante}</td>
                    <td className="px-4 py-3 text-slate-600">{acceso.correo_aspirante || "—"}</td>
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
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => abrirEditarAcceso(acceso)}
                          className="rounded-lg border border-violet-200 px-3 py-1.5 text-xs font-medium text-violet-700 transition hover:bg-violet-50"
                        >
                          Editar
                        </button>
                        <button
                          type="button"
                          onClick={() => handleEliminarAcceso(acceso)}
                          disabled={eliminando === `acceso-${acceso.id}`}
                          className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                        >
                          {eliminando === `acceso-${acceso.id}` ? "Eliminando…" : "Eliminar"}
                        </button>
                      </div>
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
                <p className="text-xs text-slate-500">{acceso.correo_aspirante || "—"}</p>
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs text-slate-400">Fecha: {formatFecha(acceso.fecha)}</span>
                  <div className="flex shrink-0 items-center gap-2">
                    <button
                      type="button"
                      onClick={() => abrirEditarAcceso(acceso)}
                      className="rounded-lg border border-violet-200 px-3 py-1.5 text-xs font-medium text-violet-700 transition hover:bg-violet-50"
                    >
                      Editar
                    </button>
                    <button
                      type="button"
                      onClick={() => handleEliminarAcceso(acceso)}
                      disabled={eliminando === `acceso-${acceso.id}`}
                      className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {eliminando === `acceso-${acceso.id}` ? "Eliminando…" : "Eliminar"}
                    </button>
                  </div>
                </div>
              </li>
            ))
          )}
        </ul>
      </section>

      {empresaForm && (
        <FormModal
          key={empresaForm.mode === "edit" ? `empresa-${empresaForm.data.folio}` : "empresa-crear"}
          title={empresaForm.mode === "edit" ? "Editar Folio de Empresa" : "Crear Folio de Empresa"}
          subtitle={
            empresaForm.mode === "edit"
              ? "Actualiza los datos de la empresa registrada."
              : "Registra una empresa cuyo folio se valida al enviar la petición de Test."
          }
          onClose={cerrarEmpresa}
        >
          <Mensaje mensaje={empresaMsg} />

          <form
            onSubmit={handleGuardarEmpresa}
            className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <div className="sm:col-span-2">
              <label htmlFor="empresa-folio" className={labelClass}>
                Folio
              </label>
              <div className="flex gap-2">
                <input
                  id="empresa-folio"
                  name="folio"
                  type="text"
                  maxLength={12}
                  placeholder="12 caracteres"
                  autoComplete="off"
                  className={`${folioInputClass} min-w-0 flex-1`}
                  defaultValue={empresaForm.mode === "edit" ? empresaForm.data.folio : ""}
                  ref={folioEmpresaRef}
                  autoFocus
                  required
                />
                <button
                  type="button"
                  onClick={generarFolioEmpresa}
                  className="shrink-0 rounded-lg border border-violet-300 bg-violet-50 px-3 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
                >
                  Generar
                </button>
              </div>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="empresa-estatus" className={labelClass}>
                Estatus
              </label>
              <select
                id="empresa-estatus"
                name="estatus"
                defaultValue={empresaForm.mode === "edit" ? empresaForm.data.estatus : "activo"}
                className={inputClass}
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>
            <div className="sm:col-span-2">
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
                defaultValue={empresaForm.mode === "edit" ? empresaForm.data.nombre_empresa : ""}
                required
              />
            </div>
            <div className="sm:col-span-2">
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
                defaultValue={empresaForm.mode === "edit" ? empresaForm.data.tipo_empresa : ""}
                required
              />
            </div>

            <div className="flex gap-3 sm:col-span-2">
              <button
                type="button"
                onClick={cerrarEmpresa}
                className="flex-1 rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={creandoEmpresa}
                className="flex-1 rounded-lg bg-violet-700 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creandoEmpresa
                  ? "Guardando…"
                  : empresaForm.mode === "edit"
                    ? "Guardar cambios"
                    : "Crear Folio de Empresa"}
              </button>
            </div>
          </form>
        </FormModal>
      )}

      {accesoForm && (
        <FormModal
          key={accesoForm.mode === "edit" ? `acceso-${accesoForm.data.id}` : "acceso-crear"}
          title={accesoForm.mode === "edit" ? "Editar Folio de Acceso" : "Crear Folio de Acceso"}
          subtitle={
            accesoForm.mode === "edit"
              ? "Actualiza los datos del aspirante y su folio de acceso."
              : "Registra un aspirante y su folio de acceso para validar la petición de Test."
          }
          onClose={cerrarAcceso}
        >
          <Mensaje mensaje={accesoMsg} />

          <form
            onSubmit={handleGuardarAcceso}
            className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2"
          >
            <div className="sm:col-span-2">
              <label htmlFor="acceso-usuario" className={labelClass}>
                Aspirante registrado
              </label>
              <select
                id="acceso-usuario"
                name="usuario"
                defaultValue=""
                onChange={handleSeleccionarAspirante}
                className={inputClass}
                autoFocus
              >
                <option value="">— Selecciona un aspirante o registra manualmente —</option>
                {usuarios.map((usuario) => (
                  <option key={usuario.idusuario} value={usuario.idusuario}>
                    {`${[usuario.nombres, usuario.apellidos].filter(Boolean).join(" ").trim() || "Sin nombre"} — ${usuario.correoregistro}`}
                  </option>
                ))}
              </select>
            </div>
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
                defaultValue={accesoForm.mode === "edit" ? accesoForm.data.nombres_aspirante : ""}
                ref={nombresAccesoRef}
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
                defaultValue={accesoForm.mode === "edit" ? accesoForm.data.apellidos_aspirante : ""}
                ref={apellidosAccesoRef}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="acceso-correo" className={labelClass}>
                Correo del aspirante
              </label>
              <input
                id="acceso-correo"
                name="correo"
                type="email"
                placeholder="correo@ejemplo.com"
                autoComplete="off"
                className={inputClass}
                defaultValue={accesoForm.mode === "edit" ? accesoForm.data.correo_aspirante : ""}
                ref={correoAccesoRef}
                required
              />
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="acceso-folio" className={labelClass}>
                Folio
              </label>
              <div className="flex gap-2">
                <input
                  id="acceso-folio"
                  name="folio"
                  type="text"
                  maxLength={12}
                  placeholder="12 caracteres"
                  autoComplete="off"
                  className={`${folioInputClass} min-w-0 flex-1`}
                  value={folioAcceso}
                  onChange={(event) => setFolioAcceso(event.target.value.toUpperCase())}
                  required
                />
                <button
                  type="button"
                  onClick={generarFolioAcceso}
                  className="shrink-0 rounded-lg border border-violet-300 bg-violet-50 px-3 text-xs font-semibold text-violet-700 transition hover:bg-violet-100"
                >
                  Generar
                </button>
              </div>
              {!folioAcceso.trim() && (
                <p className="mt-1 text-xs text-slate-400">
                  Genera o ingresa un folio para habilitar la creación.
                </p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="acceso-estatus" className={labelClass}>
                Estatus
              </label>
              <select
                id="acceso-estatus"
                name="estatus"
                defaultValue={accesoForm.mode === "edit" ? accesoForm.data.estatus : "activo"}
                className={inputClass}
              >
                <option value="activo">Activo</option>
                <option value="inactivo">Inactivo</option>
              </select>
            </div>

            <div className="flex gap-3 sm:col-span-2">
              <button
                type="button"
                onClick={cerrarAcceso}
                className="flex-1 rounded-lg border border-slate-300 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                Cancelar
              </button>
              <button
                type="submit"
                disabled={creandoAcceso || !folioAcceso.trim()}
                className="flex-1 rounded-lg bg-violet-700 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {creandoAcceso
                  ? "Guardando…"
                  : accesoForm.mode === "edit"
                    ? "Guardar cambios"
                    : "Crear Folio de Acceso"}
              </button>
            </div>
          </form>
        </FormModal>
      )}
    </div>
  );
}

export default AdminFolios;
