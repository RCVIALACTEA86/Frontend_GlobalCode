import { useEffect, useRef, useState } from "react";
import {
  listarPlantillasCorreoRequest,
  crearPlantillaCorreoRequest,
  actualizarPlantillaCorreoRequest,
  eliminarPlantillaCorreoRequest,
  subirFirmaPlantillaRequest,
  eliminarFirmaPlantillaRequest,
  obtenerFirmaPlantillaRequest,
} from "../api/admin";
import { useNotify } from "../context/useNotify";

const inputClass =
  "w-full rounded-lg border border-slate-300 bg-white px-4 py-2.5 text-base text-slate-900 placeholder-slate-400 outline-none transition focus:border-violet-500 focus:ring-2 focus:ring-violet-100 sm:text-sm";
const labelClass = "mb-1 block text-xs font-medium text-slate-500";
const htmlClass =
  "min-h-[16rem] w-full resize-y rounded-lg border border-slate-300 bg-slate-50 px-4 py-3 font-mono text-xs leading-relaxed text-slate-900 placeholder-slate-400 outline-none transition focus:border-violet-500 focus:bg-white focus:ring-2 focus:ring-violet-100 sm:min-h-[22rem] lg:min-h-[28.8rem]";
const MAX_FIRMA_BYTES = 2 * 1024 * 1024;
const LIMITE_FIRMA_RECOMENDADO = 300 * 1024;
const LIMITE_HTML_RECOMENDADO = 90 * 1024;
const FIRMA_TIPOS = ["image/png", "image/jpeg", "image/jpg", "image/webp", "image/gif"];

const TIPOS = [
  { value: "registro_usuario", label: "Registro de Usuario" },
  { value: "recepcion_documentos", label: "Recepción de Documentos" },
];

const FORM_INICIAL = {
  nombre: "",
  tipo: "registro_usuario",
  asunto: "",
  contenido_html: "",
};

const mensajeEstilos = {
  success: "bg-emerald-50 text-emerald-700",
  warning: "bg-amber-50 text-amber-800",
  error: "bg-rose-50 text-rose-600",
};

function tipoLabel(tipo) {
  return TIPOS.find((item) => item.value === tipo)?.label || tipo;
}

function tipoBadgeClass(tipo) {
  return tipo === "registro_usuario"
    ? "bg-sky-50 text-sky-700"
    : "bg-emerald-50 text-emerald-700";
}

function formatFechaHora(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("es", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function blobADataUrl(blob) {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ""));
    reader.onerror = () => reject(reader.error);
    reader.readAsDataURL(blob);
  });
}

function tamanoBytes(texto) {
  return new Blob([String(texto ?? "")]).size;
}

function insertarFirmaEnHtml(html, firmaHtml) {
  const contenido = String(html ?? "");
  if (!firmaHtml) return contenido;
  if (/<\/body\s*>/i.test(contenido)) {
    return contenido.replace(/<\/body\s*>/i, (cierre) => `${firmaHtml}\n${cierre}`);
  }
  if (/<\/html\s*>/i.test(contenido)) {
    return contenido.replace(/<\/html\s*>/i, (cierre) => `${firmaHtml}\n${cierre}`);
  }
  return `${contenido}\n${firmaHtml}`;
}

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

function PlantillaModal({ title, subtitle, onClose, children }) {
  return (
    <div
      className="fixed inset-0 z-[75] overflow-y-auto bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="plantilla-modal-title"
      onClick={onClose}
    >
      <div className="flex min-h-full items-start justify-center p-4 sm:p-6">
        <div
          className="w-full max-w-[92.16rem] rounded-3xl bg-white p-6 shadow-2xl sm:p-8 lg:p-[2.4rem]"
          onClick={(event) => event.stopPropagation()}
        >
          <div className="flex items-start justify-between gap-3">
            <div className="min-w-0">
              <h2 id="plantilla-modal-title" className="text-lg font-bold text-violet-950">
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

function AdminPlantillasCorreo() {
  const { notify } = useNotify();
  const [plantillas, setPlantillas] = useState([]);
  const [loading, setLoading] = useState(true);
  const [msg, setMsg] = useState(null);
  const [form, setForm] = useState(null);
  const [formMsg, setFormMsg] = useState(null);
  const [saving, setSaving] = useState(false);
  const [eliminandoId, setEliminandoId] = useState(null);
  const [firmaArchivo, setFirmaArchivo] = useState(null);
  const [firmaPreview, setFirmaPreview] = useState("");
  const [firmaNombre, setFirmaNombre] = useState("");
  const [firmaTamano, setFirmaTamano] = useState(0);
  const [firmaQuitar, setFirmaQuitar] = useState(false);
  const [cargandoFirma, setCargandoFirma] = useState(false);
  const firmaInputRef = useRef(null);
  const firmaCargaRef = useRef(0);

  const cargarPlantillas = async () => {
    const res = await listarPlantillasCorreoRequest();
    const data = Array.isArray(res.data) ? res.data : [];
    setPlantillas(data);
    return data;
  };

  useEffect(() => {
    let active = true;
    listarPlantillasCorreoRequest()
      .then((res) => {
        if (active) setPlantillas(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (active) {
          setMsg({
            type: "error",
            text: err.response?.data?.message || "No se pudieron cargar las plantillas de correo",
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

  const resetFirma = () => {
    firmaCargaRef.current += 1;
    setFirmaArchivo(null);
    setFirmaPreview("");
    setFirmaNombre("");
    setFirmaTamano(0);
    setFirmaQuitar(false);
    setCargandoFirma(false);
    if (firmaInputRef.current) firmaInputRef.current.value = "";
  };

  const abrirCrear = () => {
    setMsg(null);
    setFormMsg(null);
    resetFirma();
    setForm({
      mode: "create",
      id: null,
      ...FORM_INICIAL,
      tiene_firma: false,
      actualizado_en: null,
    });
  };

  const abrirEditar = (plantilla) => {
    setMsg(null);
    setFormMsg(null);
    resetFirma();
    setFirmaNombre(plantilla.firma_imagen_nombre || "");
    setFirmaTamano(Number(plantilla.firma_imagen_tamano) || 0);
    setCargandoFirma(Boolean(plantilla.tiene_firma));
    setForm({
      mode: "edit",
      id: plantilla.id,
      nombre: plantilla.nombre || "",
      tipo: plantilla.tipo || "registro_usuario",
      asunto: plantilla.asunto || "",
      contenido_html: plantilla.contenido_html || "",
      tiene_firma: Boolean(plantilla.tiene_firma),
      actualizado_en: plantilla.actualizado_en || null,
    });
  };

  const cerrarForm = () => {
    setForm(null);
    setFormMsg(null);
    resetFirma();
  };

  const formMode = form?.mode;
  const formId = form?.id;
  const formTieneFirma = Boolean(form?.tiene_firma);

  useEffect(() => {
    if (formMode !== "edit" || !formId || !formTieneFirma) return undefined;

    let active = true;
    const token = firmaCargaRef.current + 1;
    firmaCargaRef.current = token;

    obtenerFirmaPlantillaRequest(formId)
      .then((res) => blobADataUrl(res.data))
      .then((url) => {
        if (active && firmaCargaRef.current === token) setFirmaPreview(url);
      })
      .catch(() => {
        if (active && firmaCargaRef.current === token) setFirmaPreview("");
      })
      .finally(() => {
        if (active && firmaCargaRef.current === token) setCargandoFirma(false);
      });

    return () => {
      active = false;
    };
  }, [formMode, formId, formTieneFirma]);

  const handleSeleccionarFirma = async (event) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;

    setFormMsg(null);
    if (!FIRMA_TIPOS.includes(file.type)) {
      setFormMsg({
        type: "error",
        text: "Solo se permiten imágenes de firma PNG, JPG, WEBP o GIF",
      });
      return;
    }
    if (file.size > MAX_FIRMA_BYTES) {
      setFormMsg({ type: "error", text: "La imagen de firma supera el límite de 2 MB" });
      return;
    }

    try {
      const dataUrl = await blobADataUrl(file);
      firmaCargaRef.current += 1;
      setCargandoFirma(false);
      setFirmaArchivo(file);
      setFirmaPreview(dataUrl);
      setFirmaNombre(file.name);
      setFirmaTamano(file.size);
      setFirmaQuitar(false);
    } catch {
      setFormMsg({ type: "error", text: "No se pudo leer la imagen de firma" });
    }
  };

  const handleQuitarFirma = () => {
    firmaCargaRef.current += 1;
    setCargandoFirma(false);
    setFirmaArchivo(null);
    setFirmaPreview("");
    setFirmaNombre("");
    setFirmaTamano(0);
    setFirmaQuitar(Boolean(form?.mode === "edit" && form?.tiene_firma));
    if (firmaInputRef.current) firmaInputRef.current.value = "";
  };

  const handleGuardar = async (event) => {
    event.preventDefault();
    if (!form) return;
    setFormMsg(null);

    const nombre = form.nombre.trim();
    const asunto = form.asunto.trim();
    const contenido_html = form.contenido_html.trim();

    if (!nombre) {
      setFormMsg({ type: "error", text: "El nombre de la plantilla es requerido" });
      return;
    }
    if (!TIPOS.some((item) => item.value === form.tipo)) {
      setFormMsg({ type: "error", text: "Selecciona un tipo de plantilla válido" });
      return;
    }
    if (!asunto) {
      setFormMsg({ type: "error", text: "El asunto del correo es requerido" });
      return;
    }
    if (!contenido_html) {
      setFormMsg({ type: "error", text: "El código HTML de la plantilla es requerido" });
      return;
    }

    setSaving(true);
    try {
      const payload = { nombre, tipo: form.tipo, asunto, contenido_html };
      let plantillaId = form.id;

      if (form.mode === "edit") {
        await actualizarPlantillaCorreoRequest(form.id, payload);
      } else {
        const res = await crearPlantillaCorreoRequest(payload);
        plantillaId = res.data?.id;
        if (!plantillaId) {
          throw new Error("No se obtuvo el identificador de la plantilla creada");
        }
        setForm((prev) =>
          prev ? { ...prev, mode: "edit", id: plantillaId, tiene_firma: false } : prev,
        );
      }

      if (firmaArchivo) {
        await subirFirmaPlantillaRequest(plantillaId, firmaArchivo);
      } else if (firmaQuitar && form.mode === "edit" && form.tiene_firma) {
        await eliminarFirmaPlantillaRequest(plantillaId);
      }

      await cargarPlantillas();
      cerrarForm();
      notify({
        message:
          form.mode === "edit"
            ? "Plantilla de correo actualizada correctamente."
            : "Plantilla de correo creada correctamente.",
      });
    } catch (err) {
      setFormMsg({
        type: "error",
        text: err.response?.data?.message || "No se pudo guardar la plantilla de correo",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleEliminar = async (plantilla) => {
    if (!window.confirm(`¿Eliminar la plantilla de correo "${plantilla.nombre}"?`)) return;

    setMsg(null);
    setEliminandoId(plantilla.id);
    try {
      await eliminarPlantillaCorreoRequest(plantilla.id);
      await cargarPlantillas();
      notify({ message: "Plantilla de correo eliminada." });
    } catch (err) {
      setMsg({
        type: "error",
        text: err.response?.data?.message || "No se pudo eliminar la plantilla de correo",
      });
    } finally {
      setEliminandoId(null);
    }
  };

  const accionesPlantilla = (plantilla) => (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        onClick={() => abrirEditar(plantilla)}
        className="rounded-lg border border-violet-200 px-3 py-1.5 text-xs font-medium text-violet-700 transition hover:bg-violet-50"
      >
        Editar
      </button>
      <button
        type="button"
        onClick={() => handleEliminar(plantilla)}
        disabled={eliminandoId === plantilla.id}
        className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {eliminandoId === plantilla.id ? "Eliminando…" : "Eliminar"}
      </button>
    </div>
  );

  if (loading) {
    return (
      <p className="rounded-2xl bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
        Cargando plantillas de correo…
      </p>
    );
  }

  const firmaHtmlPreview = firmaPreview
    ? `<div style="margin-top:16px;"><img src="${firmaPreview}" alt="Firma" style="max-width:100%;height:auto;" /></div>`
    : "";
  const htmlVistaPrevia = form
    ? insertarFirmaEnHtml(form.contenido_html, firmaHtmlPreview)
    : "";
  const htmlBytes = form ? tamanoBytes(form.contenido_html) : 0;
  const htmlExcedeRecomendado = htmlBytes > LIMITE_HTML_RECOMENDADO;
  const firmaPesada = firmaTamano > LIMITE_FIRMA_RECOMENDADO;

  return (
    <section className="rounded-3xl bg-white p-6 shadow-sm ring-1 ring-slate-200 sm:p-8">
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-violet-950">Plantillas HTML</h2>
          <p className="mt-1 text-sm text-slate-500">
            Crea plantillas con código HTML para usarlas en los envíos automáticos de correo.
          </p>
        </div>
        <div className="flex w-full flex-col gap-2 sm:ml-auto sm:w-auto sm:flex-row sm:flex-wrap sm:items-center sm:justify-end">
          <button
            type="button"
            onClick={abrirCrear}
            className="inline-flex w-full shrink-0 items-center justify-center rounded-lg bg-violet-700 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-violet-800 sm:w-auto"
          >
            Nueva plantilla
          </button>
        </div>
      </div>

      <div className="mt-4 rounded-xl bg-violet-50 px-4 py-3 text-xs text-violet-900 sm:text-sm">
        Tipos disponibles: <span className="font-semibold">Registro de Usuario</span> y{" "}
        <span className="font-semibold">Recepción de Documentos</span>. El contenido HTML se
        guardará completo y podrá utilizarse más adelante en los procesos de envío automático.
      </div>

      <Mensaje mensaje={msg} />

      <div className="mt-6 flex flex-wrap items-center justify-between gap-2">
        <h3 className="text-sm font-semibold uppercase tracking-wider text-slate-500">
          Plantillas configuradas
        </h3>
        <span className="shrink-0 text-xs text-slate-400">
          {plantillas.length} {plantillas.length === 1 ? "plantilla" : "plantillas"}
        </span>
      </div>

      {plantillas.length === 0 ? (
        <p className="mt-4 rounded-2xl border border-dashed border-slate-200 px-6 py-10 text-center text-sm text-slate-500">
          Aún no hay plantillas de correo registradas.
        </p>
      ) : (
        <>
          <div className="mt-4 hidden overflow-x-auto md:block">
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="px-4 py-3 font-medium">Nombre</th>
                  <th className="px-4 py-3 font-medium">Tipo</th>
                  <th className="px-4 py-3 font-medium">Asunto</th>
                  <th className="px-4 py-3 font-medium">Actualización</th>
                  <th className="px-4 py-3 font-medium">Acción</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {plantillas.map((plantilla) => (
                  <tr key={plantilla.id} className="transition hover:bg-violet-50/50">
                    <td className="px-4 py-3">
                      <p className="break-words font-medium text-slate-900">{plantilla.nombre}</p>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${tipoBadgeClass(plantilla.tipo)}`}
                        >
                          {tipoLabel(plantilla.tipo)}
                        </span>
                        {plantilla.tiene_firma && (
                          <span className="inline-flex items-center rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-medium text-violet-700">
                            Con firma
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="max-w-md break-words px-4 py-3 text-slate-600">
                      {plantilla.asunto}
                    </td>
                    <td className="px-4 py-3 text-slate-500">
                      {formatFechaHora(plantilla.actualizado_en)}
                    </td>
                    <td className="px-4 py-3">{accionesPlantilla(plantilla)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <ul className="mt-4 divide-y divide-slate-100 md:hidden">
            {plantillas.map((plantilla) => (
              <li key={plantilla.id} className="flex flex-col gap-2 py-4">
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <p className="min-w-0 break-words text-sm font-medium text-slate-900">
                    {plantilla.nombre}
                  </p>
                  <div className="flex flex-wrap items-center gap-1.5">
                    <span
                      className={`inline-flex shrink-0 items-center rounded-full px-2.5 py-0.5 text-[11px] font-medium ${tipoBadgeClass(plantilla.tipo)}`}
                    >
                      {tipoLabel(plantilla.tipo)}
                    </span>
                    {plantilla.tiene_firma && (
                      <span className="inline-flex shrink-0 items-center rounded-full bg-violet-50 px-2.5 py-0.5 text-[11px] font-medium text-violet-700">
                        Con firma
                      </span>
                    )}
                  </div>
                </div>
                <p className="break-words text-xs text-slate-600">
                  Asunto: {plantilla.asunto}
                </p>
                <p className="text-xs text-slate-400">
                  Actualización: {formatFechaHora(plantilla.actualizado_en)}
                </p>
                {accionesPlantilla(plantilla)}
              </li>
            ))}
          </ul>
        </>
      )}

      {form && (
        <PlantillaModal
          title={
            form.mode === "edit"
              ? "Editar plantilla de correo"
              : "Nueva plantilla de correo"
          }
          subtitle={
            form.mode === "edit"
              ? "Actualiza los datos y el código HTML de la plantilla."
              : "Define el tipo, asunto y código HTML de la plantilla."
          }
          onClose={cerrarForm}
        >
          <Mensaje mensaje={formMsg} />

          <form onSubmit={handleGuardar} className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="plantilla-nombre" className={labelClass}>
                Nombre de la plantilla
              </label>
              <input
                id="plantilla-nombre"
                name="nombre"
                type="text"
                placeholder="Ej. Bienvenida aspirante"
                autoComplete="off"
                className={inputClass}
                value={form.nombre}
                onChange={(event) => setCampo("nombre", event.target.value)}
                autoFocus
                required
              />
            </div>
            <div>
              <label htmlFor="plantilla-tipo" className={labelClass}>
                Tipo de plantilla
              </label>
              <select
                id="plantilla-tipo"
                name="tipo"
                className={inputClass}
                value={form.tipo}
                onChange={(event) => setCampo("tipo", event.target.value)}
              >
                {TIPOS.map((tipo) => (
                  <option key={tipo.value} value={tipo.value}>
                    {tipo.label}
                  </option>
                ))}
              </select>
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="plantilla-asunto" className={labelClass}>
                Asunto del correo
              </label>
              <input
                id="plantilla-asunto"
                name="asunto"
                type="text"
                placeholder="Ej. ¡Bienvenido a GlobalCode!"
                autoComplete="off"
                className={inputClass}
                value={form.asunto}
                onChange={(event) => setCampo("asunto", event.target.value)}
                required
              />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:col-span-2 lg:grid-cols-2">
              <div className="flex min-w-0 flex-col">
                <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
                  <label htmlFor="plantilla-html" className="text-xs font-medium text-slate-500">
                    Código HTML
                  </label>
                  <span
                    className={`text-xs ${
                      htmlExcedeRecomendado
                        ? "font-semibold text-amber-700"
                        : "text-slate-400"
                    }`}
                  >
                    {(htmlBytes / 1024).toFixed(1)} KB
                  </span>
                </div>
                <textarea
                  id="plantilla-html"
                  name="contenido_html"
                  rows={14}
                  spellCheck={false}
                  placeholder={"<!DOCTYPE html>\n<html>\n  <body>\n    ...\n  </body>\n</html>"}
                  className={htmlClass}
                  value={form.contenido_html}
                  onChange={(event) => setCampo("contenido_html", event.target.value)}
                  required
                />
                <p className="mt-1 text-xs text-slate-400">
                  Inserta el código HTML completo que se usará como plantilla del correo.
                </p>
                {htmlExcedeRecomendado && (
                  <p className="mt-1 rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                    El HTML supera aproximadamente 90 KB. Algunos clientes como Gmail pueden
                    recortar el mensaje y ocultar la firma; reduce estilos o evita imágenes base64.
                  </p>
                )}
              </div>

              <div className="flex min-w-0 flex-col">
                <span className={labelClass}>Vista previa</span>
                <div className="overflow-hidden rounded-lg border border-slate-300 bg-white">
                  {htmlVistaPrevia.trim() ? (
                    <iframe
                      title="Vista previa de la plantilla"
                      srcDoc={htmlVistaPrevia}
                      sandbox=""
                      className="h-[16rem] w-full border-0 bg-white sm:h-[22rem] lg:h-[28.8rem]"
                    />
                  ) : (
                    <div className="grid h-[16rem] w-full place-items-center px-4 text-center text-xs text-slate-400 sm:h-[22rem] lg:h-[28.8rem]">
                      Escribe código HTML para ver la vista previa.
                    </div>
                  )}
                </div>
                <p className="mt-1 text-xs text-slate-400">
                  La vista previa se muestra en un marco aislado y no ejecuta scripts.
                </p>
              </div>
            </div>

            <div className="sm:col-span-2">
              <label htmlFor="plantilla-firma" className={labelClass}>
                Imagen de firma
              </label>
              <div className="flex flex-col gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 sm:flex-row sm:items-center">
                <div className="flex h-24 w-full items-center justify-center overflow-hidden rounded-lg border border-dashed border-slate-300 bg-white p-2 sm:w-48 sm:shrink-0">
                  {cargandoFirma ? (
                    <span className="text-xs text-slate-400">Cargando firma…</span>
                  ) : firmaPreview ? (
                    <img
                      src={firmaPreview}
                      alt="Vista previa de la firma"
                      className="max-h-full max-w-full object-contain"
                    />
                  ) : (
                    <span className="text-center text-xs text-slate-400">Sin firma</span>
                  )}
                </div>
                <div className="flex min-w-0 flex-1 flex-col gap-2">
                  <input
                    ref={firmaInputRef}
                    id="plantilla-firma"
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/gif"
                    onChange={handleSeleccionarFirma}
                    className="hidden"
                    aria-label="Seleccionar imagen de firma"
                  />
                  <p className="break-words text-xs text-slate-500">
                    {firmaNombre
                      ? `Archivo: ${firmaNombre}${
                          firmaTamano ? ` (${(firmaTamano / 1024).toFixed(1)} KB)` : ""
                        }`
                      : "PNG, JPG, WEBP o GIF. Máximo 2 MB. La firma se agregará automáticamente al final del correo."}
                  </p>
                  {firmaPesada && (
                    <p className="rounded-lg bg-amber-50 px-3 py-2 text-xs text-amber-800">
                      La imagen de firma supera 300 KB; se recomienda una imagen más ligera para
                      evitar problemas de visualización en algunos correos.
                    </p>
                  )}
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() => firmaInputRef.current?.click()}
                      disabled={saving}
                      className="rounded-lg border border-violet-300 bg-violet-50 px-3 py-1.5 text-xs font-semibold text-violet-700 transition hover:bg-violet-100 disabled:cursor-not-allowed disabled:opacity-60"
                    >
                      {firmaPreview ? "Cambiar imagen" : "Seleccionar imagen"}
                    </button>
                    {(firmaPreview ||
                      (form.mode === "edit" && form.tiene_firma && !firmaQuitar)) && (
                      <button
                        type="button"
                        onClick={handleQuitarFirma}
                        disabled={saving}
                        className="rounded-lg border border-rose-200 px-3 py-1.5 text-xs font-medium text-rose-600 transition hover:bg-rose-50 disabled:cursor-not-allowed disabled:opacity-60"
                      >
                        Quitar firma
                      </button>
                    )}
                  </div>
                </div>
              </div>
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
                    : "Crear plantilla"}
              </button>
            </div>

            {form.actualizado_en && (
              <p className="text-xs text-slate-400 sm:col-span-2">
                Última actualización: {formatFechaHora(form.actualizado_en)}.
              </p>
            )}
          </form>
        </PlantillaModal>
      )}
    </section>
  );
}

export default AdminPlantillasCorreo;
