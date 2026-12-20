import instanceAxios from "./axios.js";

export const adminLoginRequest = (data) => instanceAxios.post("/admin/login", data);

export const adminLogoutRequest = () => instanceAxios.post("/admin/logout");

export const adminVerifyRequest = () => instanceAxios.get("/admin/verify");

export const listarUsuariosRequest = () => instanceAxios.get("/admin/usuarios");

export const eliminarUsuarioRequest = (id) => instanceAxios.delete(`/admin/usuarios/${id}`);

export const actualizarPerfilesHabilitadoRequest = (id, habilitado) =>
  instanceAxios.patch(`/admin/usuarios/${id}/perfiles-habilitado`, { habilitado });

export const listarAdminsRequest = () => instanceAxios.get("/admin/admins");

export const crearAdminRequest = (data) => instanceAxios.post("/admin/admins", data);

export const listarFoliosEmpresasRequest = () => instanceAxios.get("/admin/folios/empresas");

export const crearFolioEmpresaRequest = (data) =>
  instanceAxios.post("/admin/folios/empresas", data);

export const actualizarFolioEmpresaRequest = (folio, data) =>
  instanceAxios.put(`/admin/folios/empresas/${folio}`, data);

export const eliminarFolioEmpresaRequest = (folio) =>
  instanceAxios.delete(`/admin/folios/empresas/${folio}`);

export const listarFoliosAccesosRequest = () => instanceAxios.get("/admin/folios/accesos");

export const crearFolioAccesoRequest = (data) => instanceAxios.post("/admin/folios/accesos", data);

export const importarFoliosAccesosRequest = (archivo) => {
  const formData = new FormData();
  formData.append("archivo", archivo);
  return instanceAxios.post("/admin/folios/accesos/importar", formData);
};

export const procesarCorreoAutomaticoRequest = (data) =>
  instanceAxios.post("/admin/folios/accesos/proceso-correo", data);

export const actualizarFolioAccesoRequest = (id, data) =>
  instanceAxios.put(`/admin/folios/accesos/${id}`, data);

export const eliminarFolioAccesoRequest = (id) =>
  instanceAxios.delete(`/admin/folios/accesos/${id}`);

export const listarDocumentosUsuariosRequest = () => instanceAxios.get("/admin/documentos");

export const descargarDocumentoProyectoRequest = (id) =>
  instanceAxios.get(`/admin/documentos/proyectos/${id}/descargar`, {
    responseType: "blob",
  });

export const descargarDocumentoPerfilRequest = (idusuario) =>
  instanceAxios.get(`/admin/documentos/perfiles/${idusuario}/descargar`, {
    responseType: "blob",
  });

export const listarConfigCorreoRequest = () => instanceAxios.get("/admin/correo");

export const crearConfigCorreoRequest = (data) => instanceAxios.post("/admin/correo", data);

export const actualizarConfigCorreoRequest = (id, data) => instanceAxios.put(`/admin/correo/${id}`, data);

export const eliminarConfigCorreoRequest = (id) => instanceAxios.delete(`/admin/correo/${id}`);

export const marcarConfigPredeterminadaRequest = (id) =>
  instanceAxios.patch(`/admin/correo/${id}/predeterminada`);

export const probarConexionCorreoRequest = (id) => instanceAxios.post(`/admin/correo/${id}/probar`);

export const listarPlantillasCorreoRequest = () => instanceAxios.get("/admin/plantillas-correo");

export const crearPlantillaCorreoRequest = (data) =>
  instanceAxios.post("/admin/plantillas-correo", data);

export const actualizarPlantillaCorreoRequest = (id, data) =>
  instanceAxios.put(`/admin/plantillas-correo/${id}`, data);

export const eliminarPlantillaCorreoRequest = (id) =>
  instanceAxios.delete(`/admin/plantillas-correo/${id}`);

export const subirFirmaPlantillaRequest = (id, archivo) => {
  const formData = new FormData();
  formData.append("firma", archivo);
  return instanceAxios.post(`/admin/plantillas-correo/${id}/firma`, formData);
};

export const eliminarFirmaPlantillaRequest = (id) =>
  instanceAxios.delete(`/admin/plantillas-correo/${id}/firma`);

export const obtenerFirmaPlantillaRequest = (id) =>
  instanceAxios.get(`/admin/plantillas-correo/${id}/firma`, { responseType: "blob" });
