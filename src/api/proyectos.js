import instanceAxios from "./axios.js";

export const listarProyectosRequest = () => instanceAxios.get("/proyectos");

export const subirProyectoRequest = (formData) =>
  instanceAxios.post("/proyectos", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const descargarProyectoUrl = (idproyecto) => `/api/proyectos/${idproyecto}/descargar`;

export const eliminarProyectoRequest = (idproyecto) =>
  instanceAxios.delete(`/proyectos/${idproyecto}`);

export const enviarPeticionTestRequest = (folio, folioAcceso) =>
  instanceAxios.post("/proyectos/test-request", { folio, folioAcceso });

export const obtenerEstadoRequest = () => instanceAxios.get("/proyectos/estado");
