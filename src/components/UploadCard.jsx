import { useRef, useState } from "react";
import { subirProyectoRequest } from "../api/proyectos";
import { useNotify } from "../context/useNotify";

const MAX_FILE_BYTES = 50 * 1024 * 1024;

function UploadIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      className="h-5 w-5"
    >
      <path
        strokeLinecap="round"
        strokeLinejoin="round"
        d="M12 16V4m0 0L7.5 8.5M12 4l4.5 4.5M4 16v2a2 2 0 0 0 2 2h12a2 2 0 0 0 2-2v-2"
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
      className="h-4 w-4"
    >
      <path strokeLinecap="round" strokeLinejoin="round" d="m5 12 4.5 4.5L19 7" />
    </svg>
  );
}

function UploadCard({
  titulo,
  descripcion,
  tipo,
  accept = ".zip,.rar",
  disabled = false,
  onUploaded,
  onUploadingChange,
}) {
  const [subiendo, setSubiendo] = useState(false);
  const [error, setError] = useState("");
  const [notice, setNotice] = useState("");
  const [hayArchivo, setHayArchivo] = useState(false);
  const inputRef = useRef(null);
  const { notify } = useNotify();

  const handleFileChange = (event) => {
    setError("");
    setNotice("");
    setHayArchivo(Boolean(event.target.files?.[0]));
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setError("");
    setNotice("");
    // La animación de onda se detiene en cuanto el usuario pulsa el botón.
    setHayArchivo(false);

    const file = inputRef.current?.files?.[0];
    if (!file) {
      setError(`Selecciona un archivo ${accept.split(",").join(" o ")}`);
      return;
    }
    const extensiones = accept
      .split(",")
      .map((ext) => ext.trim().toLowerCase().replace(/^\./, ""))
      .filter(Boolean);
    const nombre = file.name.toLowerCase();
    const valido = extensiones.some((ext) => nombre.endsWith(`.${ext}`));
    if (!valido) {
      setError(`Solo se permiten archivos ${extensiones.map((ext) => `.${ext}`).join(" o ")}`);
      return;
    }
    if (file.size > MAX_FILE_BYTES) {
      setError("El archivo supera el límite de 50 MB");
      return;
    }

    setSubiendo(true);
    onUploadingChange?.(true);
    try {
      const formData = new FormData();
      formData.append("archivo", file);
      formData.append("tipo", tipo);
      await subirProyectoRequest(formData);
      if (inputRef.current) inputRef.current.value = "";
      setNotice("Completado");
      notify({ message: "Archivo cargado correctamente." });
      onUploaded?.();
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo cargar el archivo");
    } finally {
      setSubiendo(false);
      onUploadingChange?.(false);
    }
  };

  return (
    <section className="rounded-3xl bg-white px-6 py-[1.035rem] shadow-sm ring-1 ring-slate-200 sm:px-8 sm:py-[1.386rem]">
      <div className="flex items-start gap-3">
        <div className="grid h-11 w-11 shrink-0 place-items-center rounded-2xl bg-violet-100 text-violet-700">
          <UploadIcon />
        </div>
        <div className="min-w-0">
          <h2 className="text-lg font-bold text-violet-950">{titulo}</h2>
          <p className="mt-1 text-sm text-slate-500">{descripcion}</p>
        </div>
      </div>

      <form
        onSubmit={handleSubmit}
        className="mt-[1.035rem] flex flex-col gap-3 sm:flex-row sm:items-center"
      >
        <input
          ref={inputRef}
          type="file"
          accept={accept}
          disabled={disabled}
          onChange={handleFileChange}
          className="block w-full max-w-full text-xs text-slate-600 file:mr-2 file:rounded-md file:border-0 file:bg-black file:px-3 file:py-1 file:text-xs file:font-medium file:text-white hover:file:bg-neutral-800 disabled:cursor-not-allowed disabled:opacity-60"
        />
        <div className="relative">
          {hayArchivo && (
            <span
              className="pointer-events-none absolute inset-0 animate-ping rounded-md bg-violet-400/80 motion-reduce:animate-none"
              aria-hidden="true"
            />
          )}
          <button
            type="submit"
            disabled={disabled || subiendo}
            className="relative w-full rounded-md bg-violet-700 px-3 py-1 text-xs font-semibold text-white transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto"
          >
            {subiendo ? "Subiendo…" : "Cargar archivo"}
          </button>
        </div>
      </form>

      {error && (
        <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>
      )}
      {notice && (
        <div className="mt-4 flex items-center gap-2 rounded-lg bg-emerald-50 px-3 py-2 text-sm font-medium text-emerald-700">
          <CheckIcon />
          {notice}
        </div>
      )}
    </section>
  );
}

export default UploadCard;
