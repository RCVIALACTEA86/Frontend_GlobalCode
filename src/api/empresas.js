import instanceAxios from "./axios.js";

export const validarFolioRequest = (folio) => instanceAxios.get(`/empresas/${folio}`);
