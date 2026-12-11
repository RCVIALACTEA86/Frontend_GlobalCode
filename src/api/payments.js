import instanceAxios from "./axios.js";

export const getPaymentStatusRequest = () => instanceAxios.get("/payments/status");

export const createCheckoutRequest = (tipo) => instanceAxios.post("/payments/checkout", { tipo });
