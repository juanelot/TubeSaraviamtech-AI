import Link from "next/link";

export default async function DashboardPage() {
  return (
    <div className="relative min-h-screen bg-[#0F172A] overflow-hidden">
      {/* Glow orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-10%] right-[10%] w-[500px] h-[500px] rounded-full bg-violet-600/15 blur-[120px]" />
        <div className="absolute bottom-[-5%] left-[5%] w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-[100px]" />
      </div>

      {/* Grid overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10">
        {/* Navbar */}
        <header className="border-b border-white/5 bg-white/[0.02] backdrop-blur-xl">
          <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
            <span className="text-base font-bold text-white">
              Tube<span className="text-violet-400">Saraviamtech</span>{" "}
              <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">AI</span>
            </span>
          </div>
        </header>

        {/* Content */}
        <main className="mx-auto max-w-7xl px-6 py-12">
          <div className="mb-10">
            <h1 className="text-3xl font-bold text-white">
              Bienvenido 👋
            </h1>
            <p className="mt-2 text-slate-500">¿Qué quieres analizar hoy?</p>
          </div>

          {/* Feature cards */}
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
            {/* Analizador de Canales — active */}
            <Link
              href="/dashboard/analyzer"
              className="group rounded-2xl border border-violet-500/30 bg-white/5 backdrop-blur-sm p-6 hover:border-violet-400/60 hover:bg-white/[0.08] transition-all duration-200"
            >
              <div className="text-3xl mb-4">📊</div>
              <h3 className="text-lg font-semibold text-white mb-1">Analizador de Canales</h3>
              <p className="text-sm text-slate-500 mb-4">Analiza cualquier canal de YouTube y detecta sus patrones virales.</p>
              <span className="inline-block rounded-full bg-violet-500/20 border border-violet-500/30 px-3 py-0.5 text-xs text-violet-300">
                Disponible →
              </span>
            </Link>

            {/* Generador de Guiones — active */}
            <Link
              href="/dashboard/scripts"
              className="group rounded-2xl border border-indigo-500/30 bg-white/5 backdrop-blur-sm p-6 hover:border-indigo-400/60 hover:bg-white/[0.08] transition-all duration-200"
            >
              <div className="text-3xl mb-4">✍️</div>
              <h3 className="text-lg font-semibold text-white mb-1">Generador de Guiones</h3>
              <p className="text-sm text-slate-500 mb-4">Genera guiones optimizados para YouTube con IA en segundos.</p>
              <span className="inline-block rounded-full bg-indigo-500/20 border border-indigo-500/30 px-3 py-0.5 text-xs text-indigo-300">
                Disponible →
              </span>
            </Link>

            {/* Remix Viral — coming soon */}
            <div className="group rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-6 hover:border-purple-500/20 hover:bg-white/[0.06] transition-all duration-200 cursor-not-allowed opacity-60">
              <div className="text-3xl mb-4">🔥</div>
              <h3 className="text-lg font-semibold text-white mb-1">Remix Viral</h3>
              <p className="text-sm text-slate-500 mb-4">Transforma videos virales en nuevas ideas originales para tu canal.</p>
              <span className="inline-block rounded-full bg-purple-500/10 border border-purple-500/20 px-3 py-0.5 text-xs text-purple-400">
                Próximamente
              </span>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
