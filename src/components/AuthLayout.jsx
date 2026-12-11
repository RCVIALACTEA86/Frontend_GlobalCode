import CodeScene from "./CodeScene";
import Brand from "./Brand";

function AuthLayout({ children, asideAction }) {
  return (
    <div
      className="flex min-h-screen items-center justify-center p-4 sm:p-6"
      style={{
        backgroundImage:
          "radial-gradient(1100px circle at 50% 15%, #ffffff 0%, #f3effc 45%, #e4ddf3 100%)",
      }}
    >
      <div className="grid w-full max-w-5xl overflow-hidden rounded-3xl bg-white shadow-2xl lg:min-h-[560px] lg:grid-cols-2">
        {/* Formulario */}
        <div className="flex flex-col px-6 py-8 sm:px-12 lg:px-12 xl:px-16">
          <Brand />

          <div className="flex flex-1 flex-col justify-center py-8">
            <div className="mx-auto w-full max-w-md lg:mx-0">{children}</div>
          </div>
        </div>

        {/* Panel violeta con escena */}
        <div className="relative hidden overflow-hidden bg-[#6d28d9] lg:block">
          <div
            className="absolute inset-0"
            style={{
              backgroundImage:
                "radial-gradient(circle at 20% 20%, #7c3aed 0%, transparent 55%), radial-gradient(circle at 80% 80%, #4c1d95 0%, transparent 60%)",
            }}
          />
          <CodeScene />

          <p className="absolute bottom-8 left-8 z-10 max-w-xs text-sm font-medium text-white/90">
            Bienvenido al futuro de tus proyectos.
          </p>

          {asideAction && (
            <div className="absolute bottom-6 right-6 z-10 flex items-center gap-3 rounded-xl bg-white px-5 py-3.5 text-sm text-slate-600 shadow-2xl">
              {asideAction}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

export default AuthLayout;
