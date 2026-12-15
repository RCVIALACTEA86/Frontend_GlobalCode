import instanceAxios from "./axios.js";

export const obtenerPerfilRequest = () => instanceAxios.get("/perfiles");

export const subirPerfilRequest = (formData) =>
  instanceAxios.post("/perfiles", formData, {
    headers: { "Content-Type": "multipart/form-data" },
  });

export const eliminarPerfilRequest = () => instanceAxios.delete("/perfiles");
