import { useEffect, useState } from "react";
import DashboardLayout from "../components/DashboardLayout";
import pruebaTecnicaPdf from "../sources/Prueba_Técnica_V2.pdf";
import { registrarDescargaDocumentacionRequest } from "../api/documentacion";
import { obtenerEstadoRequest } from "../api/proyectos";
import { useNotify } from "../context/useNotify";

function DocumentIcon() {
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
        d="M6 3h8l4 4v14H6a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1Z"
      />
      <path strokeLinecap="round" strokeLinejoin="round" d="M14 3v4h4M8 12h8M8 16h6" />
    </svg>
  );
}

function DownloadIcon() {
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
        d="M12 3v12m0 0 4-4m-4 4-4-4M4 17v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
      />
    </svg>
  );
}

function formatFecha(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("es", {
    dateStyle: "long",
    timeStyle: "short",
  });
}

function formatRestante(ms) {
  if (ms <= 0) return "0 h";
  const totalMin = Math.floor(ms / 60000);
  const dias = Math.floor(totalMin / 1440);
  const horas = Math.floor((totalMin % 1440) / 60);
  const minutos = totalMin % 60;
  if (dias > 0) return `${dias} día(s) ${horas} h`;
  if (horas > 0) return `${horas} h ${minutos} min`;
  return `${minutos} min`;
}

function DocumentationPage() {
  const [documentacion, setDocumentacion] = useState(null);
  const [descargando, setDescargando] = useState(false);
  const [error, setError] = useState("");
  const { notify } = useNotify();

  const aplicarEstado = (data) => {
    const fechaLimite = data?.fechaLimite ?? null;
    const restante = fechaLimite ? new Date(fechaLimite).getTime() - Date.now() : null;
    setDocumentacion({
      documentacionDescargadaEn: data?.documentacionDescargadaEn ?? null,
      fechaLimite,
      restante,
      plazoVencido: Boolean(data?.plazoVencido) || (restante !== null && restante <= 0),
    });
  };

  useEffect(() => {
    let active = true;
    obtenerEstadoRequest()
      .then((res) => {
        if (!active) return;
        aplicarEstado(res.data);
      })
      .catch(() => {});
    return () => {
      active = false;
    };
  }, []);

  const handleDescargar = async () => {
    setError("");
    setDescargando(true);
    try {
      const res = await registrarDescargaDocumentacionRequest();
      aplicarEstado(res.data);

      const enlace = document.createElement("a");
      enlace.href = pruebaTecnicaPdf;
      enlace.download = "Prueba_Tecnica_V2.pdf";
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      notify({ message: "Documentación descargada correctamente." });
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo iniciar la descarga de la documentación");
    } finally {
      setDescargando(false);
    }
  };

  const vencido = Boolean(documentacion?.plazoVencido);

  return (
    <DashboardLayout title="Documentación de Pruebas">
      <div className="mx-auto flex max-w-3xl flex-col gap-6">
        <section className="rounded-3xl bg-white px-6 py-[1.035rem] shadow-sm ring-1 ring-slate-200 sm:px-8 sm:py-[1.386rem]">
          <div className="flex items-start gap-3">
            <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-violet-100 text-violet-700">
              <DocumentIcon />
            </div>
            <div className="min-w-0">
              <h2 className="text-lg font-bold text-violet-950">Documentación de Pruebas</h2>
              <p className="mt-1 text-sm text-slate-500">
                Consulta los requisitos y el flujo para enviar tu prueba técnica.
              </p>
            </div>
          </div>

          <div className="mt-6 space-y-6 text-sm text-slate-600">
            <div>
              <h3 className="font-semibold text-violet-950">Archivos requeridos</h3>
              <ul className="mt-2 list-disc space-y-1 pl-5">
                <li>Backend o proyecto completo (.zip / .rar).</li>
                <li>Frontend (.zip / .rar, opcional).</li>
                <li>Base de Datos (.zip / .rar).</li>
                <li>Readme (.txt / .md).</li>
              </ul>
            </div>

            <div>
              <h3 className="font-semibold text-violet-950">Flujo de envío</h3>
              <ol className="mt-2 list-decimal space-y-1 pl-5">
                <li>Descarga la documentación del test con el botón de abajo.</li>
                <li>
                  Carga los archivos en la sección "Peticiones de Test." (el Frontend es opcional).
                </li>
                <li>Cuando estén completos, pulsa “Enviar Petición de Test”.</li>
                <li>Confirma el envío; después ya no podrás modificar los archivos.</li>
              </ol>
              <p className="mt-3 rounded-xl bg-amber-50 px-4 py-3 font-medium text-amber-800 ring-1 ring-amber-200">
                Una vez descargada la documentación tendrás <strong>120 horas (5 días)</strong> para
                completar el proceso. Transcurrido ese plazo, el sistema bloqueará toda petición.
              </p>
            </div>
          </div>

          {documentacion?.documentacionDescargadaEn && (
            <div
              className={`mt-6 rounded-xl px-4 py-3 text-sm font-medium ring-1 ${
                vencido
                  ? "bg-rose-50 text-rose-700 ring-rose-200"
                  : "bg-violet-50 text-violet-700 ring-violet-200"
              }`}
            >
              {vencido ? (
                <>El plazo de 120 horas ha vencido. El sistema ha bloqueado las peticiones.</>
              ) : (
                <>
                  Plazo iniciado el {formatFecha(documentacion.documentacionDescargadaEn)} · vence
                  el {formatFecha(documentacion.fechaLimite)} (quedan{" "}
                  {formatRestante(documentacion.restante)}).
                </>
              )}
            </div>
          )}

          {error && (
            <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>
          )}

          <div className="mt-6 flex flex-col gap-3 border-t border-slate-100 pt-6 sm:flex-row sm:items-center sm:justify-between">
            <div className="min-w-0">
              <p className="text-sm font-semibold text-violet-950">Documentación del Test</p>
              <p className="text-xs text-slate-500">
                Formato PDF · descarga para consultar offline
              </p>
            </div>
            <button
              type="button"
              onClick={handleDescargar}
              disabled={descargando}
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-700 px-5 py-3 text-sm font-semibold text-white shadow-sm transition hover:bg-violet-800 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-violet-500 focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-60"
            >
              <DownloadIcon />
              {descargando ? "Preparando…" : "Descargar documentación"}
            </button>
          </div>
        </section>
      </div>
    </DashboardLayout>
  );
}

export default DocumentationPage;
