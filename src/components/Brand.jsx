import Logo from "./Logo";

function Brand({ variant = "dark", className = "" }) {
  const light = variant === "light";

  return (
    <div className={`flex items-center ${light ? "gap-2" : "gap-2 sm:gap-3"} ${className}`}>
      <Logo
        className={`shrink-0 ${
          light ? "h-7 w-7 text-white" : "h-7 w-7 text-violet-700 sm:h-8 sm:w-8"
        }`}
      />
      <div
        className={`flex items-center font-semibold ${
          light
            ? "gap-1.5 text-[11px] tracking-[0.22em] text-white"
            : "gap-1.5 text-xs tracking-[0.25em] text-slate-900 sm:gap-2 sm:text-sm sm:tracking-[0.35em]"
        }`}
      >
        <span>GLOBAL</span>
        <span className={light ? "font-light text-violet-200" : "font-light text-violet-700"}>
          /
        </span>
        <span className={`font-light ${light ? "text-white/75" : "text-slate-500"}`}>CODE</span>
      </div>
    </div>
  );
}

export default Brand;
