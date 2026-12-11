function SpinnerIcon() {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="2.2"
      strokeLinecap="round"
      className="h-8 w-8 animate-spin"
      aria-hidden="true"
    >
      <path d="M12 3a9 9 0 1 0 9 9" />
    </svg>
  );
}

function ProcessingModal({ fase, progreso }) {
  const pct = Math.max(0, Math.min(100, Math.round(progreso)));

  return (
    <div
      className="fixed inset-0 z-[75] overflow-y-auto bg-black/40"
      role="dialog"
      aria-modal="true"
      aria-labelledby="procesando-title"
    >
      <div className="flex min-h-full items-center justify-center p-4">
        <div className="w-full max-w-md rounded-3xl bg-white px-6 py-8 text-center shadow-2xl sm:px-8">
          <div className="mx-auto grid h-16 w-16 place-items-center rounded-full bg-violet-100 text-violet-700">
            <SpinnerIcon />
          </div>

          <h2 id="procesando-title" className="mt-5 text-xl font-bold text-slate-900">
            Procesando tu petición
          </h2>
          <p className="mt-1 text-sm font-medium text-violet-700">{fase}…</p>

          <div className="mt-5 h-3 w-full overflow-hidden rounded-full bg-slate-100">
            <div
              className="h-full rounded-full bg-violet-600 transition-[width] duration-200 ease-linear"
              style={{ width: `${pct}%` }}
            />
          </div>
          <p className="mt-2 text-xs text-slate-400">{pct}%</p>
        </div>
      </div>
    </div>
  );
}

export default ProcessingModal;
