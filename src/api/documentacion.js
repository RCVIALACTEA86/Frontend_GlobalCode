import instanceAxios from "./axios.js";

export const registrarDescargaDocumentacionRequest = () =>
  instanceAxios.post("/documentacion/descargar");
