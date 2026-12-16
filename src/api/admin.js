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
