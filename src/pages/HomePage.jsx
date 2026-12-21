import { useCallback, useEffect, useRef, useState } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import UploadCard from "../components/UploadCard";
import ProcessingModal from "../components/ProcessingModal";
import {
  listarProyectosRequest,
  eliminarProyectoRequest,
  enviarPeticionTestRequest,
  obtenerEstadoRequest,
} from "../api/proyectos";
import { validarFolioRequest } from "../api/empresas";
import { validarFolioAccesoRequest } from "../api/accesos";
import { useNotify } from "../context/useNotify";

// El Frontend es opcional: no se exige para enviar la petición de Test.
const ARCHIVOS_REQUERIDOS = [
  { tipo: "backend", label: "Backend" },
  { tipo: "bd", label: "Base de Datos" },
  { tipo: "readme", label: "Readme" },
];

function formatBytes(bytes = 0) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function formatFecha(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("es", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function PackageIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className="h-7 w-7"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m12 3 8 4.5v9L12 21l-8-4.5v-9L12 3Z" />
      <path strokeLinecap="round" strokeLinejoin="round" d="M4 7.5 12 12l8-4.5M12 12v9" />
    </svg>
  );
}

function HomePage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const pago = searchParams.get("pago");
  const { notify } = useNotify();

  const [proyectos, setProyectos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [deletingId, setDeletingId] = useState(null);
  const [enviandoTest, setEnviandoTest] = useState(false);
  const [subidasEnCurso, setSubidasEnCurso] = useState({});
  const [testStatus, setTestStatus] = useState(null);
  const [acceso, setAcceso] = useState(null);
  const [pagoOk, setPagoOk] = useState(pago === "ok");
  const [procesando, setProcesando] = useState(false);
  const [faseProceso, setFaseProceso] = useState("Rescatando Archivos");
  const [progreso, setProgreso] = useState(0);
  const procesoRef = useRef(null);
  const [folio, setFolio] = useState("");
  const [empresa, setEmpresa] = useState(null);
  const [folioEstado, setFolioEstado] = useState(null);
  const [folioError, setFolioError] = useState("");
  const [folioAcceso, setFolioAcceso] = useState("");
  const [accesoInfo, setAccesoInfo] = useState(null);
  const [accesoEstado, setAccesoEstado] = useState(null);
  const [accesoError, setAccesoError] = useState("");

  const cargarProyectos = useCallback(async () => {
    const res = await listarProyectosRequest();
    setProyectos(res.data);
    setTestStatus(null);
  }, []);

  useEffect(() => {
    let active = true;

    listarProyectosRequest()
      .then((res) => {
        if (active) setProyectos(res.data);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "No se pudieron cargar los proyectos");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  useEffect(() => {
    let active = true;

    obtenerEstadoRequest()
      .then((res) => {
        if (active) setAcceso(res.data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  // Valida el folio cuando tiene 12 caracteres y muestra el nombre de la empresa.
  useEffect(() => {
    let active = true;
    const folioLimpio = folio.trim().toUpperCase();

    const timer = setTimeout(() => {
      if (!active) return;

      if (folioLimpio.length !== 12) {
        setEmpresa(null);
        setFolioEstado(null);
        setFolioError("");
        return;
      }

      setFolioEstado("cargando");
      validarFolioRequest(folioLimpio)
        .then((res) => {
          if (!active) return;
          setEmpresa(res.data);
          setFolioEstado("ok");
          setFolioError("");
        })
        .catch((err) => {
          if (!active) return;
          setEmpresa(null);
          setFolioEstado("error");
          setFolioError(err.response?.data?.message || "Folio de Empresa no válido");
        });
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [folio]);

  // Valida el folio de acceso cuando tiene 12 caracteres y muestra al aspirante.
  useEffect(() => {
    let active = true;
    const folioLimpio = folioAcceso.trim().toUpperCase();

    const timer = setTimeout(() => {
      if (!active) return;

      if (folioLimpio.length !== 12) {
        setAccesoInfo(null);
        setAccesoEstado(null);
        setAccesoError("");
        return;
      }

      setAccesoEstado("cargando");
      validarFolioAccesoRequest(folioLimpio)
        .then((res) => {
          if (!active) return;
          setAccesoInfo(res.data);
          setAccesoEstado("ok");
          setAccesoError("");
        })
        .catch((err) => {
          if (!active) return;
          setAccesoInfo(null);
          const data = err.response?.data;
          if (data?.code === "FOLIO_ACCESO_CADUCADO") {
            setAccesoEstado("caducado");
            setAccesoError(
              data.message || "El Folio de Acceso ha caducado, imposible enviar petición de Test.",
            );
          } else {
            setAccesoEstado("error");
            setAccesoError(data?.message || "Folio de Acceso no válido");
          }
        });
    }, 400);

    return () => {
      active = false;
      clearTimeout(timer);
    };
  }, [folioAcceso]);

  // Retorno desde Stripe: el webhook puede tardar; refresca el estado.
  useEffect(() => {
    if (pago !== "ok") return undefined;

    const refrescar = setTimeout(async () => {
      try {
        const res = await obtenerEstadoRequest();
        setAcceso(res.data);
        const proyectosRes = await listarProyectosRequest();
        setProyectos(proyectosRes.data);
      } catch {
        /* se reintentará en la próxima carga */
      }
    }, 1500);

    const ocultar = setTimeout(() => setPagoOk(false), 8000);

    return () => {
      clearTimeout(refrescar);
      clearTimeout(ocultar);
    };
  }, [pago]);

  const bloqueado = Boolean(acceso?.bloqueado);
  const plazoVencido = Boolean(acceso?.plazoVencido);
  const unicoActivo = Boolean(acceso?.unicoActivo);
  const unicoVencido = Boolean(acceso?.unicoVencido);
  const tieneAcceso = Boolean(acceso?.tieneAcceso);

  const tiposCargados = new Set(proyectos.map((proyecto) => proyecto.tipo));
  const faltantes = ARCHIVOS_REQUERIDOS.filter((archivo) => !tiposCargados.has(archivo.tipo));
  const archivosCompletos = faltantes.length === 0;
  const accesoCaducado = accesoEstado === "caducado";
  const foliosValidos = Boolean(empresa) && Boolean(accesoInfo);
  const listoParaEnviar = !loading && archivosCompletos && foliosValidos && !accesoCaducado;
  const puedeEnviarTest = listoParaEnviar && !bloqueado && tieneAcceso;
  const faltaFolioEmpresa = archivosCompletos && folio.trim().length !== 12;
  const faltaFolioAcceso = archivosCompletos && folioAcceso.trim().length !== 12;

  // Limpia el intervalo de la barra de progreso si se desmonta el componente.
  useEffect(
    () => () => {
      if (procesoRef.current) clearInterval(procesoRef.current);
    },
    [],
  );

  const iniciarEnvioTest = async () => {
    const folioLimpio = folio.trim().toUpperCase();
    if (folioLimpio.length !== 12) {
      setTestStatus({
        type: "error",
        text: "El Folio de Empresa debe tener 12 caracteres (letras mayúsculas y números)",
      });
      return;
    }

    const folioAccesoLimpio = folioAcceso.trim().toUpperCase();
    if (folioAccesoLimpio.length !== 12) {
      setTestStatus({
        type: "error",
        text: "El Folio de Acceso debe tener 12 caracteres (letras mayúsculas y números)",
      });
      return;
    }

    if (accesoCaducado) {
      notify({
        type: "warning",
        title: "Folio caducado",
        message: "El Folio de Acceso ha caducado, imposible enviar petición de Test.",
      });
      return;
    }

    if (!foliosValidos) {
      setTestStatus({
        type: "error",
        text: "Debes ingresar un Folio de Empresa y un Folio de Acceso válidos",
      });
      return;
    }

    if (!archivosCompletos) {
      setTestStatus({
        type: "error",
        text: "Debes cargar el Backend, la Base de Datos y el Readme antes de enviar la petición de Test (el Frontend es opcional)",
      });
      return;
    }

    setTestStatus(null);
    setEnviandoTest(true);
    setProcesando(true);
    setProgreso(0);
    setFaseProceso("Rescatando Archivos");

    const inicio = Date.now();
    const intervalo = setInterval(() => {
      const transcurrido = Date.now() - inicio;
      setProgreso(Math.min(100, (transcurrido / 25000) * 100));
      setFaseProceso(
        transcurrido < 10000 ? "Rescatando Archivos" : "Enviando Archivos al Compilador",
      );
    }, 200);
    procesoRef.current = intervalo;

    let apiError = null;
    let apiWarning = null;
    try {
      await enviarPeticionTestRequest(folioLimpio, folioAccesoLimpio);
      try {
        const estadoRes = await obtenerEstadoRequest();
        setAcceso(estadoRes.data);
      } catch {
        /* el estado se refrescará en la próxima carga */
      }
    } catch (err) {
      const data = err.response?.data;
      if (data?.code === "FOLIO_ACCESO_CADUCADO") {
        setAccesoInfo(null);
        setAccesoEstado("caducado");
        setAccesoError(
          data.message || "El Folio de Acceso ha caducado, imposible enviar petición de Test.",
        );
        apiWarning =
          data.message || "El Folio de Acceso ha caducado, imposible enviar petición de Test.";
      } else {
        apiError = data?.message || "No se pudo enviar la petición de Test";
      }
    }

    // La barra de carga dura 25 s: 10 s "Rescatando Archivos" y 15 s "Enviando Archivos al Compilador".
    if (!apiError && !apiWarning) {
      const restante = Math.max(0, 25000 - (Date.now() - inicio));
      if (restante > 0) {
        await new Promise((resolve) => setTimeout(resolve, restante));
      }
    }

    if (procesoRef.current) {
      clearInterval(procesoRef.current);
      procesoRef.current = null;
    }
    setProgreso(100);
    setProcesando(false);
    setEnviandoTest(false);

    if (apiError) {
      notify({ type: "error", message: apiError });
    } else if (apiWarning) {
      notify({ type: "warning", title: "Folio caducado", message: apiWarning });
    } else {
      notify({
        duration: 0,
        message:
          "Los archivos del proyecto se han cargado correctamente. Se enviará una notificación del estatus del proyecto cuando el servidor haya completado el proceso.",
      });
    }
  };

  const ejecutarEliminar = async (proyecto) => {
    setError("");
    setDeletingId(proyecto.idproyecto);
    try {
      await eliminarProyectoRequest(proyecto.idproyecto);
      await cargarProyectos();
      notify({ message: "Archivo eliminado correctamente." });
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo eliminar el archivo");
    } finally {
      setDeletingId(null);
    }
  };

  const handleEliminar = (proyecto) => {
    notify({
      type: "error",
      title: "Eliminar archivo",
      message: `¿Eliminar "${proyecto.nombre_archivo}"?`,
      confirm: true,
      duration: 0,
      acceptLabel: "Eliminar",
      cancelLabel: "Cancelar",
      onAccept: () => ejecutarEliminar(proyecto),
    });
  };

  const descripcionTest = (() => {
    if (loading) return "Cargando archivos…";
    if (plazoVencido)
      return "El plazo de 120 horas (5 días) para completar el proceso ha vencido. El sistema ha bloqueado las peticiones.";
    if (unicoVencido && !acceso?.suscripcionActiva)
      return "Tu acceso de 24 horas ha vencido. Paga de nuevo ($35) o contrata el plan mensual ($90) para continuar.";
    if (bloqueado)
      return "Petición enviada. Para cargar o enviar otra petición, paga de nuevo ($35) o contrata el plan mensual ($90).";
    if (accesoCaducado) return "";
    if (!tieneAcceso) return "";
    if (acceso?.suscripcionActiva)
      return "Puedes reenviar peticiones durante el mes. Los archivos y compilaciones se actualizarán.";
    if (unicoActivo)
      return "Puedes reenviar peticiones por un plazo de 24 hrs. Los archivos y compilaciones se actualizarán.";
    if (faltantes.length > 0)
      return `Faltan archivos: ${faltantes.map((archivo) => archivo.label).join(", ")}.`;
    return "Los archivos requeridos están cargados. Ya puedes enviar la petición.";
  })();

  // Plan libre (sin plan contratado): barra de 15 s que se interrumpe sin llegar al 100 %.
  const iniciarPlanLibre = async () => {
    setEnviandoTest(true);
    setProcesando(true);
    setProgreso(0);
    setFaseProceso("Rescatando Archivos");

    const duracion = 15000;
    const inicio = Date.now();
    const intervalo = setInterval(() => {
      const transcurrido = Date.now() - inicio;
      setProgreso(Math.min(85, (transcurrido / duracion) * 85));
    }, 150);
    procesoRef.current = intervalo;

    await new Promise((resolve) => setTimeout(resolve, duracion));

    if (procesoRef.current) {
      clearInterval(procesoRef.current);
      procesoRef.current = null;
    }
    setProcesando(false);
    setEnviandoTest(false);

    notify({
      type: "error",
      title: "Límite alcanzado",
      duration: 0,
      message:
        "La compilación de los archivos de tu proyecto superó el máximo de carga permitida por el server. Intenta eliminar archivos temporales o residuos del proyecto que no se utilizarán o adquiere un Plan.",
      onAccept: () => navigate("/planes"),
    });
  };

  const marcarSubida = (tipo, activo) => setSubidasEnCurso((prev) => ({ ...prev, [tipo]: activo }));
  const haySubidasActivas = Object.values(subidasEnCurso).some(Boolean);

  const handleTestClick = () => {
    if (haySubidasActivas || plazoVencido || loading) return;
    // No se puede enviar sin los folios válidos y los archivos requeridos cargados.
    if (!archivosCompletos || !foliosValidos) return;
    if (!tieneAcceso) {
      iniciarPlanLibre();
      return;
    }
    if (!puedeEnviarTest || enviandoTest) return;
    iniciarEnvioTest();
  };

  const botonTexto = "Enviar Petición de Test";

  const botonDeshabilitado = plazoVencido
    ? true
    : haySubidasActivas || loading
      ? true
      : bloqueado || !tieneAcceso
        ? !listoParaEnviar
        : !puedeEnviarTest || enviandoTest;

  // Efecto de onda cuando el usuario ya cargó Backend, Base de Datos y Readme y puede enviar la petición.
  const mostrarOndaTest = archivosCompletos && !botonDeshabilitado;

  return (
    <DashboardLayout title="Peticiones de Test">
      <div className="flex flex-col gap-6">
        {pagoOk && (
          <div className="rounded-2xl bg-emerald-50 px-4 py-3 text-sm font-medium text-emerald-700 ring-1 ring-emerald-200">
            Pago confirmado. Tu acceso se actualizará en unos segundos.
          </div>
        )}

        <section className="rounded-3xl bg-white px-6 py-[1.035rem] shadow-sm ring-1 ring-slate-200 sm:px-8 sm:py-[1.386rem]">
          <div>
            <label htmlFor="folio-empresa" className="block text-sm font-semibold text-violet-950">
              Folio de Empresa
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
              <input
                id="folio-empresa"
                type="text"
                value={folio}
                onChange={(event) => setFolio(event.target.value.toUpperCase())}
                maxLength={12}
                placeholder="INGRESA EL FOLIO DE EMPRESA"
                autoComplete="off"
                disabled={bloqueado}
                className="w-full max-w-[16rem] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm uppercase tracking-[0.12em] text-slate-900 placeholder:text-xs placeholder-slate-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:opacity-60"
              />

              {folioEstado === "cargando" && (
                <p className="text-xs text-slate-500">Validando folio…</p>
              )}

              {folioEstado === "ok" && empresa && (
                <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  {empresa.nombre_empresa}
                  <span className="font-normal text-slate-500">· {empresa.tipo_empresa}</span>
                </p>
              )}

              {folioEstado === "error" && <p className="text-xs text-rose-600">{folioError}</p>}

              {faltaFolioEmpresa && (
                <p className="relative inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-amber-800">
                  <span
                    className="gc-wave-amber-soft pointer-events-none absolute inset-0 rounded-md"
                    aria-hidden="true"
                  />
                  <span className="relative h-1.5 w-1.5 rounded-full bg-amber-500" />
                  <span className="relative">Falta completar el Folio de Empresa</span>
                </p>
              )}
            </div>
          </div>

          <div className="mt-5">
            <label htmlFor="folio-acceso" className="block text-sm font-semibold text-violet-950">
              Folio de Acceso
            </label>
            <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-2">
              <input
                id="folio-acceso"
                type="text"
                value={folioAcceso}
                onChange={(event) => setFolioAcceso(event.target.value.toUpperCase())}
                maxLength={12}
                placeholder="Ingresa el folio de acceso"
                autoComplete="off"
                disabled={bloqueado}
                className="w-full max-w-[16rem] rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm uppercase tracking-[0.12em] text-slate-900 placeholder:text-xs placeholder-slate-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 disabled:cursor-not-allowed disabled:opacity-60"
              />

              {accesoEstado === "cargando" && (
                <p className="text-xs text-slate-500">Validando folio…</p>
              )}

              {accesoEstado === "ok" && accesoInfo && (
                <p className="inline-flex items-center gap-1.5 text-sm font-medium text-emerald-700">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                  Folio de Acceso Válido
                </p>
              )}

              {accesoEstado === "caducado" && (
                <p className="inline-flex items-center gap-1.5 text-sm font-medium text-amber-800">
                  <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                  {accesoError}
                </p>
              )}

              {accesoEstado === "error" && (
                <p className="inline-flex items-center gap-1.5 text-xs text-rose-600">
                  <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                  Folio de Acceso No Válido
                </p>
              )}

              {faltaFolioAcceso && (
                <p className="relative inline-flex items-center gap-1.5 rounded-md text-xs font-medium text-amber-800">
                  <span
                    className="gc-wave-amber-soft pointer-events-none absolute inset-0 rounded-md"
                    aria-hidden="true"
                  />
                  <span className="relative h-1.5 w-1.5 rounded-full bg-amber-500" />
                  <span className="relative">Falta completar el Folio de Acceso</span>
                </p>
              )}
            </div>
          </div>
        </section>

        <UploadCard
          titulo="Cargar Backend o Proyecto Completo"
          descripcion="Sube un archivo .zip o .rar. del proyecto completo o solo el Backend si esta separado."
          tipo="backend"
          disabled={bloqueado}
          onUploaded={cargarProyectos}
          onUploadingChange={(activo) => marcarSubida("backend", activo)}
        />

        <UploadCard
          titulo="Cargar Frontend (Opcional)"
          descripcion="Opcional. Sube un archivo .zip o .rar con el Frontend, si esta separado del Backend."
          tipo="frontend"
          disabled={bloqueado}
          onUploaded={cargarProyectos}
          onUploadingChange={(activo) => marcarSubida("frontend", activo)}
        />

        <UploadCard
          titulo="Cargar Base de Datos"
          descripcion="Sube un archivo .zip o .rar con la base de datos usada en el proyecto."
          tipo="bd"
          disabled={bloqueado}
          onUploaded={cargarProyectos}
          onUploadingChange={(activo) => marcarSubida("bd", activo)}
        />

        <UploadCard
          titulo="Cargar Readme"
          descripcion="Sube un archivo .txt o .md con el readme del proyecto."
          tipo="readme"
          accept=".txt,.md"
          disabled={bloqueado}
          onUploaded={cargarProyectos}
          onUploadingChange={(activo) => marcarSubida("readme", activo)}
        />

        <section className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
          <div className="flex items-center justify-between border-b border-slate-100 px-6 py-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
              Archivos cargados
            </h2>
            <span className="text-xs text-slate-400">{proyectos.length} archivo(s)</span>
          </div>

          {error && <p className="px-6 pt-4 text-sm text-rose-600">{error}</p>}

          {loading ? (
            <p className="px-6 py-10 text-center text-sm text-slate-500">Cargando…</p>
          ) : proyectos.length === 0 ? (
            <div className="flex flex-col items-center justify-center px-6 py-14 text-center">
              <div className="grid h-14 w-14 place-items-center rounded-2xl bg-violet-100 text-violet-700">
                <PackageIcon />
              </div>
              <p className="mt-4 text-sm font-semibold text-slate-600">Aún no hay archivos</p>
              <p className="mt-1 max-w-xs text-sm text-slate-400">
                Sube backend, frontend, base de datos (.zip / .rar) o readme (.txt / .md).
              </p>
            </div>
          ) : (
            <ul className="divide-y divide-slate-100">
              {proyectos.map((proyecto) => (
                <li
                  key={proyecto.idproyecto}
                  className="flex flex-col gap-3 px-6 py-4 sm:flex-row sm:items-center sm:justify-between"
                >
                  <div className="min-w-0">
                    <div className="flex min-w-0 flex-wrap items-center gap-2">
                      <p className="min-w-0 truncate text-sm font-medium text-slate-900">
                        {proyecto.nombre_archivo}
                      </p>
                      <span className="rounded-full bg-violet-50 px-2 py-0.5 text-[11px] font-medium text-violet-700">
                        {proyecto.tipo === "frontend"
                          ? "Frontend"
                          : proyecto.tipo === "readme"
                            ? "Readme"
                            : proyecto.tipo === "bd"
                              ? "Base de Datos"
                              : "Backend"}
                      </span>
                      <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                        <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                        Completado
                      </span>
                    </div>
                    <p className="mt-1 text-xs text-slate-500">
                      {formatBytes(proyecto.tamano)} · {formatFecha(proyecto.creado_en)}
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => handleEliminar(proyecto)}
                    disabled={bloqueado || deletingId === proyecto.idproyecto}
                    className="w-full shrink-0 rounded-lg border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                  >
                    {deletingId === proyecto.idproyecto ? "Eliminando…" : "Eliminar"}
                  </button>
                </li>
              ))}
            </ul>
          )}
        </section>

        <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
          <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-violet-950">Petición de Test</h2>
              {descripcionTest && <p className="mt-1 text-sm text-slate-500">{descripcionTest}</p>}
              <div className="mt-2 flex flex-wrap items-center gap-2">
                {acceso?.suscripcionActiva && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-2.5 py-0.5 text-[11px] font-medium text-emerald-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                    Plan Ilimitado Mensual:
                  </span>
                )}
                {unicoActivo && !acceso?.suscripcionActiva && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-amber-50 px-2.5 py-0.5 text-[11px] font-medium text-amber-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                    Plan Acceso 24 Hrs:
                  </span>
                )}
                {!tieneAcceso &&
                  (plazoVencido || unicoVencido ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-rose-50 px-2.5 py-0.5 text-[11px] font-medium text-rose-600">
                      <span className="h-1.5 w-1.5 rounded-full bg-rose-500" />
                      {plazoVencido ? "Plazo vencido" : "Acceso 24 h vencido"}
                    </span>
                  ) : (
                    <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-medium text-sky-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                      Peticiones Libres
                    </span>
                  ))}
                {acceso?.fechaLimite && !plazoVencido && (
                  <span className="inline-flex items-center gap-1 rounded-full bg-sky-50 px-2.5 py-0.5 text-[11px] font-medium text-sky-700">
                    <span className="h-1.5 w-1.5 rounded-full bg-sky-500" />
                    Vence: {formatFecha(acceso.fechaLimite)}
                  </span>
                )}
              </div>
              {accesoCaducado && (
                <p className="mt-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800">
                  El Folio de Acceso ha caducado, imposible enviar peticiones de Test.
                </p>
              )}
            </div>
            <div className="relative w-full sm:w-auto sm:shrink-0">
              {mostrarOndaTest && (
                <span
                  className="gc-wave pointer-events-none absolute inset-0 rounded-lg"
                  aria-hidden="true"
                />
              )}
              <button
                type="button"
                disabled={botonDeshabilitado}
                onClick={handleTestClick}
                className="relative w-full rounded-lg bg-violet-700 px-6 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 sm:w-auto"
              >
                {botonTexto}
              </button>
            </div>
          </div>

          {mostrarOndaTest && (
            <div className="relative mt-4 flex items-start gap-2 rounded-lg bg-amber-50 px-3 py-2 text-sm font-medium text-amber-800 ring-1 ring-amber-200">
              <span
                className="gc-wave-amber pointer-events-none absolute inset-0 rounded-lg"
                aria-hidden="true"
              />
              <span className="relative mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-amber-500" />
              <p className="relative">
                Para completar el proceso es necesario enviar la Petición de Test.
              </p>
            </div>
          )}

          {testStatus && (
            <p
              className={`mt-4 rounded-lg px-3 py-2 text-sm ${
                testStatus.type === "success"
                  ? "bg-emerald-50 text-emerald-700"
                  : "bg-rose-50 text-rose-600"
              }`}
            >
              {testStatus.text}
            </p>
          )}
        </section>
      </div>

      {procesando && <ProcessingModal fase={faseProceso} progreso={progreso} />}
    </DashboardLayout>
  );
}

export default HomePage;
