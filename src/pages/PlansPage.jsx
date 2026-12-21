import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import DashboardLayout from "../components/DashboardLayout";
import { createCheckoutRequest, getPaymentStatusRequest } from "../api/payments";

const OPCIONES = [
  {
    id: "unico",
    nombre: "Acceso 24 horas",
    precio: 35,
    periodo: "MXN / 24 horas",
    descripcion: "Sube peticiones de Test sin límites durante 24 horas.",
    features: [
      "Peticiones ilimitadas durante 24 horas",
      "Sube backend, frontend, base de datos y readme sin límite",
      "Compilaciones de hasta 500MB",
      "Al terminar las 24 h puedes volver a pagar",
    ],
    destacado: false,
  },
  {
    id: "ilimitado",
    nombre: "Ilimitado mensual",
    precio: 90,
    periodo: "MXN / mes",
    descripcion: "Peticiones de Test ilimitadas durante un mes.",
    features: [
      "Peticiones de Test ilimitadas",
      "Edita y reenvía cuando quieras",
      "Compilaciones de hasta 1GB",
      "Se renueva cada mes",
    ],
    destacado: true,
  },
];

function formatFecha(value) {
  if (!value) return "—";
  return new Date(value).toLocaleString("es", {
    dateStyle: "medium",
    timeStyle: "short",
  });
}

function PlansPage() {
  const navigate = useNavigate();
  const [acceso, setAcceso] = useState(null);
  const [loading, setLoading] = useState(null);
  const [error, setError] = useState("");
  const [warning, setWarning] = useState("");

  useEffect(() => {
    let active = true;

    getPaymentStatusRequest()
      .then((res) => {
        if (active) setAcceso(res.data);
      })
      .catch(() => {});

    return () => {
      active = false;
    };
  }, []);

  const handlePagar = async (tipo) => {
    setError("");
    setWarning("");
    setLoading(tipo);
    try {
      const { data } = await createCheckoutRequest(tipo);
      if (data?.url) {
        window.location.assign(data.url);
        return;
      }
      setError("No se pudo iniciar el pago. Intenta de nuevo.");
    } catch (err) {
      const message = err.response?.data?.message || "";
      const modeMismatch =
        err.response?.data?.code === "STRIPE_MODE_MISMATCH" ||
        (import.meta.env.DEV &&
          /no such price/i.test(message) &&
          /(test mode|live mode)/i.test(message));

      if (modeMismatch) {
        setWarning(
          "El proceso de pago debe realizarse en producción. La configuración de Stripe en local no permite completar la compra.",
        );
        return;
      }

      setError(message || "No se pudo iniciar el pago. Intenta de nuevo.");
    } finally {
      setLoading(null);
    }
  };

  const suscripcionActiva = Boolean(acceso?.suscripcionActiva);
  const unicoActivo = Boolean(acceso?.unicoActivo);

  return (
    <DashboardLayout title="Planes">
      <div className="mx-auto max-w-5xl">
        <section className="rounded-3xl bg-white px-6 py-6 shadow-sm ring-1 ring-slate-200 sm:px-8">
          <h2 className="text-lg font-bold text-violet-950">Pago de Petición de Test</h2>
          <p className="mt-1 text-sm text-slate-500">
            Elige entre 24 horas de peticiones ilimitadas o un mes completo de peticiones
            ilimitadas. Precios en pesos mexicanos (MXN).
          </p>

          <div className="mt-4 flex flex-wrap items-center gap-2 text-sm">
            {suscripcionActiva && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 font-medium text-emerald-700">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />
                Plan Ilimitado Mensual:
              </span>
            )}
            {unicoActivo && !suscripcionActiva && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-amber-50 px-3 py-1 font-medium text-amber-700">
                <span className="h-1.5 w-1.5 rounded-full bg-amber-500" />
                Plan Acceso 24 Hrs:
                {acceso?.accesoUnicoHasta ? ` · vence ${formatFecha(acceso.accesoUnicoHasta)}` : ""}
              </span>
            )}
            {!suscripcionActiva && !unicoActivo && (
              <span className="inline-flex items-center gap-1.5 rounded-full bg-slate-100 px-3 py-1 font-medium text-slate-600">
                Sin pago activo
              </span>
            )}
          </div>

          {error && (
            <p className="mt-4 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>
          )}
          {warning && (
            <p className="mt-4 rounded-lg bg-amber-50 px-3 py-2 text-sm text-amber-700">
              {warning}
            </p>
          )}
        </section>

        <div className="mt-6 grid gap-6 md:grid-cols-2">
          {OPCIONES.map((opcion) => {
            const esIlimitado = opcion.id === "ilimitado";
            const esActual = esIlimitado ? suscripcionActiva : unicoActivo;

            return (
              <div
                key={opcion.id}
                className={`flex flex-col rounded-3xl border bg-white p-6 shadow-sm ${
                  opcion.destacado ? "border-violet-400" : "border-slate-200"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <h3 className="text-lg font-bold text-violet-950">{opcion.nombre}</h3>
                  {opcion.destacado && (
                    <span className="rounded-full bg-violet-100 px-2.5 py-0.5 text-xs font-semibold text-violet-700">
                      Recomendado
                    </span>
                  )}
                  {esActual && (
                    <span className="rounded-full bg-violet-700 px-2.5 py-0.5 text-xs font-semibold text-white">
                      Actual
                    </span>
                  )}
                </div>

                <p className="mt-1 text-sm text-slate-500">{opcion.descripcion}</p>

                <p className="mt-4 text-violet-950">
                  <span className="text-3xl font-bold">${opcion.precio}</span>
                  <span className="text-sm text-slate-500"> {opcion.periodo}</span>
                </p>

                <ul className="mt-5 flex-1 space-y-2">
                  {opcion.features.map((feature) => (
                    <li key={feature} className="flex items-start gap-2 text-sm text-slate-600">
                      <svg
                        viewBox="0 0 24 24"
                        fill="none"
                        stroke="currentColor"
                        strokeWidth="2.5"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                        className="mt-0.5 h-4 w-4 shrink-0 text-violet-600"
                      >
                        <path d="M20 6 9 17l-5-5" />
                      </svg>
                      {feature}
                    </li>
                  ))}
                </ul>

                <button
                  type="button"
                  onClick={() => handlePagar(opcion.id)}
                  disabled={loading !== null || esActual}
                  className={`mt-6 w-full rounded-lg py-2.5 text-sm font-semibold transition disabled:cursor-not-allowed disabled:opacity-60 ${
                    opcion.destacado
                      ? "bg-violet-700 text-white hover:bg-violet-800"
                      : "border border-slate-300 text-slate-700 hover:bg-slate-50"
                  }`}
                >
                  {esActual
                    ? "Plan actual"
                    : loading === opcion.id
                      ? "Redirigiendo…"
                      : esIlimitado
                        ? "Suscribirme $90 MXN/mes"
                        : "Pagar $35 MXN"}
                </button>
              </div>
            );
          })}
        </div>

        <button
          type="button"
          onClick={() => navigate("/home")}
          className="mt-6 text-sm font-medium text-violet-700 transition hover:text-violet-900"
        >
          ← Volver a Peticiones de Test
        </button>
      </div>
    </DashboardLayout>
  );
}

export default PlansPage;
