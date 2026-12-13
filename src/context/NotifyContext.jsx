import { useCallback, useEffect, useRef, useState } from "react";
import { NotifyContext } from "./useNotify.js";
import Toast from "../components/Toast.jsx";

const DEFAULT_DURATION = 4000;

export function NotifyProvider({ children }) {
  const [toast, setToast] = useState(null);
  const timerRef = useRef(null);

  const close = useCallback(() => {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }
    setToast(null);
  }, []);

  const notify = useCallback((payload) => {
    const data = typeof payload === "string" ? { message: payload } : payload || {};
    const type = data.type === "error" ? "error" : data.type === "warning" ? "warning" : "success";

    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setToast({
      type,
      title:
        data.title ??
        (type === "error" ? "Algo salió mal" : type === "warning" ? "Atención" : "¡Excelente!"),
      message: data.message ?? "",
      confirm: Boolean(data.confirm),
      acceptLabel: data.acceptLabel,
      cancelLabel: data.cancelLabel,
      onAccept: typeof data.onAccept === "function" ? data.onAccept : null,
      onCancel: typeof data.onCancel === "function" ? data.onCancel : null,
    });

    const duration = data.duration ?? DEFAULT_DURATION;
    if (duration > 0) {
      timerRef.current = setTimeout(() => {
        setToast(null);
        timerRef.current = null;
      }, duration);
    }
  }, []);

  useEffect(
    () => () => {
      if (timerRef.current) clearTimeout(timerRef.current);
    },
    [],
  );

  return (
    <NotifyContext.Provider value={{ notify, close }}>
      {children}
      {toast && <Toast toast={toast} onClose={close} />}
    </NotifyContext.Provider>
  );
}
