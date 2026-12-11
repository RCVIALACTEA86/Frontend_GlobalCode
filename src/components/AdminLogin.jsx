import { useState } from "react";
import AuthLayout from "./AuthLayout";
import PasswordField from "./PasswordField";

const labelClass = "mb-2 block text-xs font-medium text-slate-500";
const inputClass =
  "w-full border-0 border-b border-slate-300 bg-transparent px-0 py-2 text-base text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-violet-700 sm:text-sm";

function AdminLogin({ onLogin }) {
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [remember, setRemember] = useState(true);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const formData = new FormData(e.target);
    setLoading(true);

    try {
      await onLogin({
        correoRegistro: formData.get("correoRegistro"),
        password: formData.get("password"),
        remember,
      });
    } catch (err) {
      setError(err.response?.data?.message || "No se pudo iniciar sesión como administrador");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="w-full">
        <span className="inline-flex rounded-full bg-violet-100 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-violet-700">
          Administración
        </span>
        <h1 className="mt-4 text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          Acceso admin
        </h1>
        <p className="mt-3 text-sm text-slate-500">
          Ingresa con una cuenta con rol de administrador.
        </p>

        {error && (
          <p className="mt-6 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>
        )}

        <div className="mt-8 space-y-5 sm:mt-10 sm:space-y-6">
          <div>
            <label htmlFor="correoRegistro" className={labelClass}>
              Correo
            </label>
            <input
              id="correoRegistro"
              name="correoRegistro"
              type="email"
              placeholder="correo@ejemplo.com"
              autoComplete="username"
              className={inputClass}
              required
            />
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>
              Contraseña
            </label>
            <PasswordField id="password" autoComplete="current-password" />
          </div>
        </div>

        <div className="mt-8 flex items-center justify-between">
          <label className="flex items-center gap-2 text-sm text-slate-600">
            <input
              type="checkbox"
              checked={remember}
              onChange={(e) => setRemember(e.target.checked)}
              className="h-4 w-4 rounded border-slate-300 accent-violet-700"
            />
            Recordarme
          </label>

          <button
            type="submit"
            disabled={loading}
            className="rounded-md bg-violet-700 px-5 py-2.5 text-sm font-semibold text-white shadow-lg shadow-violet-700/30 transition hover:bg-violet-800 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {loading ? "Ingresando…" : "Ingresar"}
          </button>
        </div>
      </form>
    </AuthLayout>
  );
}

export default AdminLogin;
