import { useEffect, useRef, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import { obtenerPerfilRequest, subirPerfilRequest, eliminarPerfilRequest } from "../api/perfiles";
import { useAuth } from "../context/useAuth";
import { useNotify } from "../context/useNotify";

const MAX_FILE_BYTES = 50 * 1024 * 1024;

const DOCUMENTOS = [
  "Cargar CURP",
  "Cargar INE",
  "Cargar Certificado, Título o Comprobante de Estudio",
  "Cargar Comprobante Domicilio",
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

function FolderIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.6"
      className="h-5 w-5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M3 7a2 2 0 0 1 2-2h4l2 2h8a2 2 0 0 1 2 2v8a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2V7Z"
      />
    </svg>
  );
}

function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      className="h-4 w-4 shrink-0"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4.5 4.5L19 7" />
    </svg>
  );
}

function DocumentacionPerfilesPage() {
  const inputRef = useRef(null);
  const { refreshUser } = useAuth();
  const { notify } = useNotify();
  const [habilitado, setHabilitado] = useState(null);
  const [hayArchivo, setHayArchivo] = useState(false);
  const [perfil, setPerfil] = useState(null);
  const [loading, setLoading] = useState(true);
  const [subiendo, setSubiendo] = useState(false);
  const [eliminando, setEliminando] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;

    const cargar = async () => {
      const data = await refreshUser();
      if (!active) return;
      if (!data) {
        setLoading(false);
        return;
      }

      const habilitada = Boolean(data.perfilesHabilitado);
      setHabilitado(habilitada);
      if (!habilitada) {
        setLoading(false);
        return;
      }

      try {
        const res = await obtenerPerfilRequest();
        if (active) setPerfil(res.data ?? null);
      } catch (err) {
        if (!active) return;
        if (err.response?.data?.code === "PERFILES_NO_HABILITADO") {
          setHabilitado(false);
        } else {
          setError(err.response?.data?.message || "No se pudo cargar tu documentación");
        }
      } finally {
        if (active) setLoading(false);
      }
    };

    cargar();

    return () => {
      active = false;
    };
  }, [refreshUser]);

  const handleSubir = async (event) => {
    event.preventDefault();
    setError("");
    // La animación de onda se detiene en cuanto el usuario pulsa el botón.
    setHayArchivo(false);

    const file = inputRef.current?.files?.[0];
    if (!file) {
      setError("Selecciona un archivo .zip o .rar con tu documentación");
      return;
    }

    const nombre = file.name.toLowerCase();
    if (!nombre.endsWith(".zip") && !nombre.endsWith(".rar")) {
      setError("Solo se permiten archivos .zip o .rar");
      return;
    }

    if (file.size > MAX_FILE_BYTES) {
      setError("El archivo supera el límite de 50 MB");
      return;
    }

    setSubiendo(true);
    try {
      const formData = new FormData();
      formData.append("archivo", file);
      const res = await subirPerfilRequest(formData);
      setPerfil(res.data);
      if (inputRef.current) inputRef.current.value = "";
      notify({ message: "Documentación cargada correctamente." });
    } catch (err) {
      if (err.response?.data?.code === "PERFILES_NO_HABILITADO") {
        setHabilitado(false);
      } else {
        setError(err.response?.data?.message || "No se pudo cargar la documentación");
      }
    } finally {
      setSubiendo(false);
    }
  };

  const ejecutarEliminar = async () => {
    setError("");
    setEliminando(true);
    try {
      await eliminarPerfilRequest();
      setPerfil(null);
      notify({ message: "Documentación eliminada correctamente." });
    } catch (err) {
      if (err.response?.data?.code === "PERFILES_NO_HABILITADO") {
        setHabilitado(false);
      } else {
        setError(err.response?.data?.message || "No se pudo eliminar la documentación");
      }
    } finally {
      setEliminando(false);
    }
  };

  const handleEliminar = () => {
    notify({
      type: "error",
      title: "Eliminar documentación",
      message: `¿Eliminar "${perfil?.nombre_archivo}"?`,
      confirm: true,
      duration: 0,
      acceptLabel: "Eliminar",
      cancelLabel: "Cancelar",
      onAccept: ejecutarEliminar,
    });
  };

  if (loading && habilitado === null) {
    return (
      <DashboardLayout title="Documentación & Perfiles">
        <div className="mx-auto max-w-3xl">
          <p className="rounded-2xl bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
            Cargando…
          </p>
        </div>
      </DashboardLayout>
    );
  }

  if (habilitado === false) {
    return (
      <DashboardLayout title="Documentación & Perfiles">
        <div className="mx-auto max-w-3xl">
          <section className="rounded-3xl bg-white px-6 py-10 text-center shadow-sm ring-1 ring-slate-200 sm:px-8">
            <div className="mx-auto grid h-12 w-12 place-items-center rounded-2xl bg-slate-100 text-slate-500">
              <FolderIcon />
            </div>
            <h2 className="mt-4 text-lg font-bold text-violet-950">Sección no disponible</h2>
            <p className="mt-2 text-sm text-slate-500">
              La sección Documentación & Perfiles no está habilitada para tu cuenta. Contacta al
              administrador para activarla.
            </p>
          </section>
        </div>
      </DashboardLayout>
    );
  }

  return (
    <DashboardLayout title="Documentación & Perfiles">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <section className="rounded-3xl bg-white px-6 py-[1.035rem] shadow-sm ring-1 ring-slate-200 sm:px-8 sm:py-[1.386rem]">
          <div className="flex items-start gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-violet-100 text-violet-700">
              <FolderIcon />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-violet-950">Documentación & Perfiles</h2>
              <p className="mt-1 text-sm text-slate-500">
                Carga tu documentación en un solo archivo .zip o .rar para completar tu perfil.
              </p>
            </div>
          </div>

          <div className="mt-6">
            <h3 className="text-sm font-semibold text-violet-950">Documentos requeridos</h3>
            <ul className="mt-3 space-y-2">
              {DOCUMENTOS.map((documento) => (
                <li key={documento} className="flex items-start gap-2 text-sm text-slate-600">
                  <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-violet-100 text-violet-700">
                    <CheckIcon />
                  </span>
                  {documento}
                </li>
              ))}
            </ul>
            <p className="mt-4 rounded-xl bg-amber-50 px-4 py-3 text-sm font-medium text-amber-800 ring-1 ring-amber-200">
              Todos los archivos deberán ser escaneados a color con la mejor calidad y nitidez
              posible en formato PDF. Los documentos deberán ser cargados en un solo archivo .zip o
              .rar.
            </p>
          </div>
        </section>

        <section className="rounded-3xl bg-white px-6 py-[1.035rem] shadow-sm ring-1 ring-slate-200 sm:px-8 sm:py-[1.386rem]">
          <h2 className="text-lg font-bold text-violet-950">Cargar documentación</h2>
          <p className="mt-1 text-sm text-slate-500">
            Sube un solo archivo .zip o .rar con tu CURP, INE, comprobante de estudios y comprobante
            de domicilio.
          </p>

          <form
            onSubmit={handleSubir}
            className="mt-[1.035rem] flex flex-col gap-3 sm:flex-row sm:items-center"
          >
            <input
              ref={inputRef}
              type="file"
              accept=".zip,.rar"
              disabled={subiendo}
              onChange={(event) => {
                setError("");
                setHayArchivo(Boolean(event.target.files?.[0]));
              }}
              className="block w-full max-w-full text-xs text-slate-600 file:mr-2 file:rounded-md file:border-0 file:bg-black file:px-3 file:py-1 file:text-xs file:font-medium file:text-white hover:file:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
            />
            <div className="relative shrink-0">
              {hayArchivo && (
                <span
                  className="pointer-events-none absolute inset-0 animate-ping rounded-md bg-violet-400/80 motion-reduce:animate-none"
                  aria-hidden="true"
                />
              )}
              <button
                type="submit"
                disabled={subiendo}
                className="relative w-full rounded-md bg-violet-700 px-3 py-1 text-xs font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
              >
                {subiendo ? "Subiendo…" : "Cargar archivo"}
              </button>
            </div>
          </form>

          {error && (
            <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>
          )}

          <div className="mt-6 border-t border-slate-100 pt-5">
            <h3 className="text-sm font-semibold text-violet-950">Archivo cargado</h3>

            {loading ? (
              <p className="mt-3 text-sm text-slate-500">Cargando…</p>
            ) : perfil ? (
              <div className="mt-3 flex flex-col gap-3 rounded-2xl bg-slate-50 px-4 py-3 ring-1 ring-slate-200 sm:flex-row sm:items-center sm:justify-between">
                <div className="min-w-0 flex-1">
                  <div className="flex min-w-0 items-center gap-2">
                    <p className="min-w-0 flex-1 truncate text-sm font-medium text-slate-900">
                      {perfil.nombre_archivo}
                    </p>
                    <span className="inline-flex shrink-0 items-center gap-1 rounded-full bg-emerald-50 px-2 py-0.5 text-[11px] font-medium text-emerald-700">
                      <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                      Completado
                    </span>
                  </div>
                  <p className="mt-1 text-xs text-slate-500">
                    {formatBytes(perfil.tamano)} · Actualizado:{" "}
                    {formatFecha(perfil.actualizado_en || perfil.creado_en)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleEliminar}
                  disabled={eliminando}
                  className="w-full shrink-0 rounded-lg border border-rose-200 px-3 py-2 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
                >
                  {eliminando ? "Eliminando…" : "Eliminar"}
                </button>
              </div>
            ) : (
              <p className="mt-3 text-sm text-slate-400">
                Aún no has cargado tu documentación. Sube un archivo .zip o .rar.
              </p>
            )}
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

export default DocumentacionPerfilesPage;
