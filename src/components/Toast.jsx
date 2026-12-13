function CheckIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-12 w-12"
      aria-hidden="true"
    >
      <path d="m5 12.5 4.5 4.5L19 7" />
    </svg>
  );
}

function ErrorIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.5"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-12 w-12"
      aria-hidden="true"
    >
      <path d="M12 7v6" />
      <path d="M12 17h.01" />
    </svg>
  );
}

function CloseIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2"
      strokeLinecap="round"
      strokeLinejoin="round"
      className="h-4 w-4"
      aria-hidden="true"
    >
      <path d="M6 6l12 12M18 6 6 18" />
    </svg>
  );
}

function Toast({ toast, onClose }) {
  const esError = toast.type === "error";
  const esWarning = toast.type === "warning";
  const esConfirm = Boolean(toast.confirm);

  const handleCancel = () => {
    toast.onCancel?.();
    onClose();
  };

  return (
    <div
      className="fixed inset-0 z-[80] overflow-y-auto bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="toast-title"
      onClick={esConfirm ? handleCancel : onClose}
    >
      <div className="flex min-h-full items-center justify-center p-4">
        <div
          className="relative w-full max-w-md rounded-3xl bg-white px-6 py-8 text-center shadow-2xl sm:px-8"
          onClick={(event) => event.stopPropagation()}
        >
          <button
            type="button"
            onClick={esConfirm ? handleCancel : onClose}
            aria-label="Cerrar"
            className="absolute right-3 top-3 grid h-9 w-9 place-items-center rounded-full bg-slate-100 text-slate-500 transition hover:bg-slate-200"
          >
            <CloseIcon />
          </button>

          <div
            className={`mx-auto grid h-24 w-24 place-items-center rounded-full border-4 ${
              esError
                ? "border-rose-500 text-rose-500"
                : esWarning
                  ? "border-amber-500 text-amber-500"
                  : "border-violet-600 text-violet-600"
            }`}
          >
            {esError || esWarning ? <ErrorIcon /> : <CheckIcon />}
          </div>

          <h2 id="toast-title" className="mt-6 text-2xl font-bold text-slate-900">
            {toast.title}
          </h2>
          {toast.message && <p className="mt-2 text-sm text-slate-500">{toast.message}</p>}

          {esConfirm ? (
            <div className="mt-6 flex gap-3">
              <button
                type="button"
                onClick={handleCancel}
                className="flex-1 rounded-xl border border-slate-300 py-3 text-sm font-semibold text-slate-700 transition hover:bg-slate-50"
              >
                {toast.cancelLabel || "Cancelar"}
              </button>
              <button
                type="button"
                onClick={() => {
                  toast.onAccept?.();
                  onClose();
                }}
                className={`flex-1 rounded-xl py-3 text-sm font-semibold text-white transition ${
                  esError
                    ? "bg-rose-600 hover:bg-rose-700"
                    : esWarning
                      ? "bg-amber-500 hover:bg-amber-600"
                      : "bg-violet-600 hover:bg-violet-700"
                }`}
              >
                {toast.acceptLabel || "Aceptar"}
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => {
                toast.onAccept?.();
                onClose();
              }}
              className={`mt-6 w-full rounded-xl py-3 text-sm font-semibold text-white transition ${
                esError
                  ? "bg-rose-600 hover:bg-rose-700"
                  : esWarning
                    ? "bg-amber-500 hover:bg-amber-600"
                    : "bg-violet-600 hover:bg-violet-700"
              }`}
            >
              Aceptar
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

export default Toast;
