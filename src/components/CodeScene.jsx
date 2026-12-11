const projects = [
  { name: "landing-page", lang: "CSS", tint: "bg-violet-300" },
  { name: "api-core", lang: "Node", tint: "bg-fuchsia-300" },
  { name: "portfolio", lang: "React", tint: "bg-purple-300" },
];

const pills = [
  { label: "git push", position: "left-[26%] top-[6%]" },
  { label: "</>", position: "right-[24%] bottom-[10%]" },
  { label: "npm run build", position: "left-[42%] bottom-[5%]" },
];

function CodeScene() {
  return (
    <div className="pointer-events-none absolute inset-0 overflow-hidden" aria-hidden="true">
      <div className="absolute -left-24 top-0 h-72 w-72 rounded-full bg-violet-400/30 blur-3xl" />
      <div className="absolute -right-10 top-1/4 h-80 w-80 rounded-full bg-fuchsia-500/30 blur-3xl" />
      <div className="absolute bottom-0 left-1/3 h-72 w-72 rounded-full bg-purple-300/20 blur-3xl" />

      <div className="gc-grid absolute inset-x-0 bottom-0 h-[70%]" />

      <div className="gc-float absolute left-[5%] top-[12%] w-52">
        <div className="rotate-[-5deg] rounded-2xl border border-white/20 bg-white/10 p-3.5 shadow-2xl backdrop-blur-md">
          <div className="mb-2.5 flex items-center gap-1.5">
            <span className="h-2 w-2 rounded-full bg-rose-300/80" />
            <span className="h-2 w-2 rounded-full bg-amber-300/80" />
            <span className="h-2 w-2 rounded-full bg-emerald-300/80" />
            <span className="ml-2 font-mono text-[9px] tracking-wide text-white/60">app.tsx</span>
          </div>
          <div className="space-y-1 font-mono text-[9px] leading-relaxed text-white/70">
            <p>
              <span className="text-violet-200">const</span> project = {"{"}
            </p>
            <p className="pl-3">
              name: <span className="text-fuchsia-200">'global-code'</span>,
            </p>
            <p className="pl-3">
              stack: [<span className="text-fuchsia-200">'react'</span>,{" "}
              <span className="text-fuchsia-200">'node'</span>],
            </p>
            <p>{"}"};</p>
            <p>
              <span className="text-violet-200">await</span> store(project);
              <span className="gc-cursor ml-0.5 inline-block h-2.5 w-1 translate-y-0.5 bg-violet-200" />
            </p>
          </div>
        </div>
      </div>

      <div
        className="gc-float absolute right-[5%] top-[9%] w-48"
        style={{ animationDelay: "-2.5s" }}
      >
        <div className="rotate-[3deg] rounded-2xl border border-white/20 bg-white/10 p-3.5 shadow-2xl backdrop-blur-md">
          <div className="mb-2.5 flex items-center justify-between">
            <span className="text-[9px] font-semibold uppercase tracking-[0.2em] text-white/60">
              Repositorios
            </span>
            <span className="rounded-full bg-white/15 px-2 py-0.5 text-[8px] text-white/70">3</span>
          </div>
          <ul className="space-y-1.5">
            {projects.map((project) => (
              <li
                key={project.name}
                className="flex items-center gap-2 rounded-lg bg-white/5 px-2 py-1"
              >
                <span className={`h-1.5 w-1.5 rounded-full ${project.tint}`} />
                <span className="flex-1 truncate font-mono text-[9px] text-white/80">
                  {project.name}
                </span>
                <span className="text-[8px] text-white/50">{project.lang}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>

      <div
        className="gc-float absolute bottom-[18%] left-[7%] w-44"
        style={{ animationDelay: "-4s" }}
      >
        <div className="rotate-[2deg] rounded-2xl border border-white/20 bg-white/10 p-3.5 shadow-2xl backdrop-blur-md">
          <div className="flex items-center gap-2.5">
            <svg
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.6"
              className="h-7 w-7 text-violet-200"
            >
              <ellipse cx="12" cy="6" rx="7" ry="3" />
              <path d="M5 6v6c0 1.66 3.13 3 7 3s7-1.34 7-3V6" />
              <path d="M5 12v6c0 1.66 3.13 3 7 3s7-1.34 7-3v-6" />
            </svg>
            <div>
              <p className="font-mono text-[10px] text-white/80">projects.db</p>
              <p className="text-[8px] text-white/50">128 registros seguros</p>
            </div>
          </div>
          <div className="mt-2.5 h-1.5 w-full overflow-hidden rounded-full bg-white/15">
            <div className="h-full w-2/3 rounded-full bg-violet-200/80" />
          </div>
        </div>
      </div>

      <div
        className="gc-float absolute bottom-[22%] right-[6%] w-48"
        style={{ animationDelay: "-1.5s" }}
      >
        <div className="rotate-[-3deg] rounded-2xl border border-white/20 bg-white/10 p-3.5 shadow-2xl backdrop-blur-md">
          <div className="mb-1.5 flex items-center justify-between">
            <span className="font-mono text-[9px] text-white/60">main</span>
            <span className="text-[8px] text-violet-200">deploy</span>
          </div>
          <svg viewBox="0 0 200 56" className="h-12 w-full" fill="none">
            <path
              d="M6 14H70C90 14 90 42 110 42H194"
              stroke="rgba(255,255,255,0.35)"
              strokeWidth="2"
              className="gc-flow"
            />
            <path
              d="M40 42H194"
              stroke="rgba(255,255,255,0.2)"
              strokeWidth="2"
              strokeDasharray="4 6"
            />
            <circle cx="6" cy="14" r="4" fill="#ddd6fe" />
            <circle cx="70" cy="14" r="4" fill="#ddd6fe" />
            <circle cx="110" cy="42" r="4" fill="#c4b5fd" />
            <circle cx="150" cy="42" r="4" fill="#ddd6fe" />
            <circle cx="194" cy="42" r="4" fill="#ddd6fe" />
          </svg>
        </div>
      </div>

      {pills.map((pill) => (
        <div
          key={pill.label}
          className={`gc-float absolute ${pill.position}`}
          style={{ animationDelay: "-3s" }}
        >
          <span className="inline-block rotate-3 rounded-full border border-white/20 bg-white/10 px-2.5 py-1 font-mono text-[9px] text-white/70 backdrop-blur-sm">
            {pill.label}
          </span>
        </div>
      ))}
    </div>
  );
}

export default CodeScene;
