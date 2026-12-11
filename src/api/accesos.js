import instanceAxios from "./axios.js";

export const validarFolioAccesoRequest = (folio) => instanceAxios.get(`/accesos/${folio}`);
