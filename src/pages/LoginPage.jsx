import { useAuth } from "../context/useAuth";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import AuthLayout from "../components/AuthLayout";
import PasswordField from "../components/PasswordField";

const labelClass = "mb-2 block text-xs font-medium text-slate-500";
const inputClass =
  "w-full border-0 border-b border-slate-300 bg-transparent px-0 py-2 text-base text-slate-900 placeholder-slate-400 outline-none transition-colors focus:border-violet-700 sm:text-sm";
const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

function LoginPage() {
  const { login, register } = useAuth();
  const navigate = useNavigate();
  const [mode, setMode] = useState("login");
  const [error, setError] = useState("");
  const [remember, setRemember] = useState(true);

  const isRegister = mode === "register";

  const switchMode = () => {
    setError("");
    setMode(isRegister ? "login" : "register");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const formData = new FormData(e.target);
    const correoRegistro = formData.get("correoRegistro");
    const password = formData.get("password");

    try {
      if (isRegister) {
        const nombres = formData.get("nombres")?.trim();
        const apellidos = formData.get("apellidos")?.trim();
        const confirmPassword = formData.get("confirmPassword");

        if (!nombres || !apellidos) {
          setError("Los nombres y apellidos son obligatorios");
          return;
        }

        if (!correoRegistro || !emailRegex.test(correoRegistro.trim())) {
          setError("Ingresa un correo con formato válido");
          return;
        }

        if (!password || password.length < 6) {
          setError("La contraseña debe tener al menos 6 caracteres");
          return;
        }

        if (password !== confirmPassword) {
          setError("Las contraseñas no coinciden");
          return;
        }

        await register({
          nombres,
          apellidos,
          correoRegistro: correoRegistro.trim(),
          password,
          remember,
        });
      } else {
        await login({
          correoRegistro,
          password,
          remember,
        });
      }

      navigate("/home");
    } catch (err) {
      setError(
        err.response?.data?.error ||
          err.response?.data?.message ||
          (isRegister ? "Error al crear la cuenta" : "Error al iniciar sesión"),
      );
    }
  };

  return (
    <AuthLayout>
      <form onSubmit={handleSubmit} className="w-full">
        <h1 className="text-3xl font-bold tracking-tight text-slate-900 sm:text-5xl">
          {isRegister ? "Crear cuenta" : "Iniciar sesión"}
        </h1>
        <p className="mt-3 text-sm text-slate-500">
          {isRegister
            ? "Regístrate para comenzar a enviar tus proyectos."
            : "La Plataforma Correcta para Pruebas de Desarrollos Tecnológicos."}
        </p>

        {error && (
          <p className="mt-6 rounded-lg bg-rose-50 px-3 py-2 text-sm text-rose-600">{error}</p>
        )}

        <div className="mt-8 space-y-5 sm:mt-10 sm:space-y-6">
          {isRegister && (
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6">
              <div>
                <label htmlFor="nombres" className={labelClass}>
                  Nombres
                </label>
                <input
                  id="nombres"
                  name="nombres"
                  type="text"
                  placeholder="Nombres"
                  autoComplete="given-name"
                  className={inputClass}
                  required
                />
              </div>

              <div>
                <label htmlFor="apellidos" className={labelClass}>
                  Apellidos
                </label>
                <input
                  id="apellidos"
                  name="apellidos"
                  type="text"
                  placeholder="Apellidos"
                  autoComplete="family-name"
                  className={inputClass}
                  required
                />
              </div>
            </div>
          )}

          <div>
            <label htmlFor="correoRegistro" className={labelClass}>
              {isRegister ? "Correo" : "Usuario"}
            </label>
            <input
              id="correoRegistro"
              name="correoRegistro"
              type={isRegister ? "email" : "text"}
              placeholder={isRegister ? "correo@ejemplo.com" : "usuario"}
              autoComplete={isRegister ? "email" : "username"}
              className={inputClass}
              required
            />
          </div>

          <div>
            <label htmlFor="password" className={labelClass}>
              Contraseña
            </label>
            <PasswordField
              id="password"
              autoComplete={isRegister ? "new-password" : "current-password"}
              minLength={isRegister ? 6 : undefined}
            />
          </div>

          {isRegister && (
            <div>
              <label htmlFor="confirmPassword" className={labelClass}>
                Confirmar contraseña
              </label>
              <PasswordField
                id="confirmPassword"
                name="confirmPassword"
                autoComplete="new-password"
                minLength={6}
              />
            </div>
          )}
        </div>

        {isRegister ? (
          <button
            type="submit"
            className="mt-6 w-full rounded-md bg-violet-700 px-4 py-3 text-sm font-semibold text-white shadow-lg shadow-violet-700/30 transition hover:bg-violet-800 active:scale-[0.99] sm:mt-8"
          >
            Crear cuenta
          </button>
        ) : (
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
              aria-label="Entrar"
              className="flex h-12 w-12 items-center justify-center rounded-md bg-violet-700 text-white shadow-lg shadow-violet-700/30 transition hover:bg-violet-800 active:scale-95"
            >
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                className="h-5 w-5"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  d="M4 12h15m0 0-5.5-5.5M19 12l-5.5 5.5"
                />
              </svg>
            </button>
          </div>
        )}

        <p className="mt-6 text-center text-sm text-slate-500 sm:mt-8">
          {isRegister ? "¿Ya tienes cuenta?" : "¿Aún no te has registrado?"}{" "}
          <button
            type="button"
            onClick={switchMode}
            className="font-semibold text-violet-700 transition hover:text-violet-800"
          >
            {isRegister ? "Iniciar sesión" : "Crea una cuenta."}
          </button>
        </p>
      </form>
    </AuthLayout>
  );
}

export default LoginPage;
