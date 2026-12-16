import { useEffect, useState } from "react";
import {
  listarDocumentosUsuariosRequest,
  descargarDocumentoProyectoRequest,
  descargarDocumentoPerfilRequest,
} from "../api/admin";
import { useNotify } from "../context/useNotify";

const DOCUMENTOS = [
  { tipo: "backend", label: "Backend" },
  { tipo: "frontend", label: "Frontend" },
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

function nombreCompleto(usuario) {
  return [usuario.nombres, usuario.apellidos].filter(Boolean).join(" ").trim() || "Sin nombre";
}

function inicial(usuario) {
  const base = nombreCompleto(usuario);
  return (base === "Sin nombre" ? usuario.correoregistro : base).charAt(0).toUpperCase();
}

function ArchivoCell({ archivo, descargando, onDescargar }) {
  if (!archivo) {
    return <span className="text-slate-400">Sin archivo</span>;
  }

  return (
    <div className="flex min-w-0 flex-col gap-1.5">
      <p
        className="max-w-[9.5rem] truncate text-sm font-medium text-slate-900"
        title={archivo.nombre_archivo}
      >
        {archivo.nombre_archivo}
      </p>
      <p className="whitespace-nowrap text-[11px] text-slate-500">
        {formatBytes(archivo.tamano)} · {formatFecha(archivo.actualizado_en || archivo.creado_en)}
      </p>
      <button
        type="button"
        onClick={onDescargar}
        disabled={descargando}
        className="w-fit rounded-lg border border-violet-200 px-3 py-1.5 text-xs font-medium text-violet-700 transition hover:bg-violet-50 disabled:cursor-not-allowed disabled:opacity-60"
      >
        {descargando ? "Descargando…" : "Descargar"}
      </button>
    </div>
  );
}

function AdminDocumentos() {
  const { notify } = useNotify();
  const [usuarios, setUsuarios] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [descargando, setDescargando] = useState(null);

  useEffect(() => {
    let active = true;

    listarDocumentosUsuariosRequest()
      .then((res) => {
        if (active) setUsuarios(Array.isArray(res.data) ? res.data : []);
      })
      .catch((err) => {
        if (active) {
          setError(err.response?.data?.message || "No se pudieron cargar los documentos");
        }
      })
      .finally(() => {
        if (active) setLoading(false);
      });

    return () => {
      active = false;
    };
  }, []);

  const descargar = async ({ key, request, nombreArchivo }) => {
    setDescargando(key);
    try {
      const res = await request();
      const url = URL.createObjectURL(res.data);
      const enlace = document.createElement("a");
      enlace.href = url;
      enlace.download = nombreArchivo;
      document.body.appendChild(enlace);
      enlace.click();
      enlace.remove();
      URL.revokeObjectURL(url);
    } catch {
      notify({ type: "error", message: "No se pudo descargar el archivo" });
    } finally {
      setDescargando(null);
    }
  };

  if (loading) {
    return (
      <p className="rounded-2xl bg-white px-6 py-10 text-center text-sm text-slate-500 shadow-sm ring-1 ring-slate-200">
        Cargando documentos…
      </p>
    );
  }

  return (
    <div className="flex flex-col gap-6">
      {error && <p className="rounded-lg bg-rose-50 px-4 py-3 text-sm text-rose-600">{error}</p>}

      <section className="rounded-3xl bg-white shadow-sm ring-1 ring-slate-200">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-4 py-4 sm:px-6">
          <h2 className="text-sm font-semibold uppercase leading-tight tracking-wider text-slate-500">
            Documentos de Usuarios
          </h2>
          <span className="shrink-0 text-xs text-slate-400">{usuarios.length} usuario(s)</span>
        </div>

        {usuarios.length === 0 ? (
          <p className="px-6 py-10 text-center text-sm text-slate-500">
            Aún no hay aspirantes registrados.
          </p>
        ) : (
          <div className="overflow-x-auto overscroll-x-contain">
            <table className="w-full min-w-[1040px] text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500">
                <tr>
                  <th className="sticky left-0 z-20 whitespace-nowrap border-r border-slate-100 bg-slate-50 px-4 py-3 font-medium sm:px-6">
                    Usuario
                  </th>
                  <th className="whitespace-nowrap px-4 py-3 font-medium sm:px-6">Correo</th>
                  {DOCUMENTOS.map(({ tipo, label }) => (
                    <th key={tipo} className="whitespace-nowrap px-3 py-3 font-medium sm:px-4">
                      {label}
                    </th>
                  ))}
                  <th className="whitespace-nowrap px-3 py-3 font-medium sm:px-4">
                    Documentación & Perfiles
                  </th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {usuarios.map((usuario) => {
                  const archivos = Array.isArray(usuario.archivos) ? usuario.archivos : [];
                  const porTipo = new Map(archivos.map((archivo) => [archivo.tipo, archivo]));
                  const perfil = usuario.perfil;

                  return (
                    <tr
                      key={usuario.idusuario}
                      className="group align-top transition hover:bg-violet-50/50"
                    >
                      <td className="sticky left-0 z-10 border-r border-slate-100 bg-white px-4 py-4 transition group-hover:bg-violet-50 sm:px-6">
                        <div className="flex min-w-0 items-center gap-3">
                          <div className="grid h-9 w-9 shrink-0 place-items-center rounded-full bg-violet-100 text-sm font-semibold text-violet-700">
                            {inicial(usuario)}
                          </div>
                          <span className="max-w-[10rem] truncate font-medium text-slate-900">
                            {nombreCompleto(usuario)}
                          </span>
                        </div>
                      </td>
                      <td className="max-w-[13rem] break-words px-4 py-4 text-slate-600 sm:px-6">
                        {usuario.correoregistro}
                      </td>
                      {DOCUMENTOS.map(({ tipo }) => {
                        const archivo = porTipo.get(tipo);
                        const key = `${tipo}-${archivo?.idproyecto}`;
                        return (
                          <td key={tipo} className="px-3 py-4 sm:px-4">
                            <ArchivoCell
                              archivo={archivo}
                              descargando={descargando === key}
                              onDescargar={() =>
                                descargar({
                                  key,
                                  request: () =>
                                    descargarDocumentoProyectoRequest(archivo.idproyecto),
                                  nombreArchivo: archivo.nombre_archivo,
                                })
                              }
                            />
                          </td>
                        );
                      })}
                      <td className="px-3 py-4 sm:px-4">
                        <ArchivoCell
                          archivo={perfil}
                          descargando={descargando === `perfil-${usuario.idusuario}`}
                          onDescargar={() =>
                            descargar({
                              key: `perfil-${usuario.idusuario}`,
                              request: () => descargarDocumentoPerfilRequest(usuario.idusuario),
                              nombreArchivo: perfil.nombre_archivo,
                            })
                          }
                        />
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default AdminDocumentos;
