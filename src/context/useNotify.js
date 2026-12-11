import { createContext, useContext } from "react";

export const NotifyContext = createContext(null);

export const useNotify = () => {
  const context = useContext(NotifyContext);
  if (!context) {
    throw new Error("useNotify debe usarse dentro de un NotifyProvider");
  }
  return context;
};
