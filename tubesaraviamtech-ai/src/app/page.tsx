import Link from "next/link";

export default function Home() {

  return (
    <main className="relative min-h-screen bg-[#0F172A] overflow-hidden flex flex-col items-center justify-center px-4">
      {/* Background glow orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-10%] left-[20%] w-[500px] h-[500px] rounded-full bg-violet-600/20 blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[10%] w-[400px] h-[400px] rounded-full bg-indigo-600/15 blur-[100px]" />
        <div className="absolute top-[40%] left-[-5%] w-[300px] h-[300px] rounded-full bg-purple-700/10 blur-[80px]" />
      </div>

      {/* Grid pattern overlay */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10 text-center max-w-3xl">
        {/* Badge */}
        <div className="mb-6 inline-flex items-center gap-2 rounded-full border border-violet-500/30 bg-violet-500/10 px-4 py-1.5 text-sm text-violet-300 backdrop-blur-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-violet-400 animate-pulse" />
          Plataforma SaaS impulsada por IA
        </div>

        {/* Heading */}
        <h1 className="text-6xl font-bold tracking-tight text-white mb-5 leading-tight">
          TubeSaraviamtech{" "}
          <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">
            AI
          </span>
        </h1>

        <p className="text-xl text-slate-400 mb-10 leading-relaxed">
          Analiza canales de la competencia, detecta videos virales y genera{" "}
          <span className="text-slate-300">guiones automáticamente</span> con IA.
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/dashboard"
            className="group relative rounded-full bg-violet-600 hover:bg-violet-500 text-white font-semibold px-8 py-3.5 transition-all duration-200 shadow-lg shadow-violet-600/30 hover:shadow-violet-500/40"
          >
            Empezar ahora
            <span className="ml-2 inline-block transition-transform group-hover:translate-x-1">→</span>
          </Link>
        </div>

        {/* Feature pills */}
        <div className="mt-16 flex flex-wrap gap-3 justify-center">
          {["Análisis de canales", "Detección viral", "Generador de guiones", "Remix viral", "Dashboard IA"].map((f) => (
            <span
              key={f}
              className="rounded-full border border-white/10 bg-white/5 px-4 py-1.5 text-sm text-slate-400 backdrop-blur-sm"
            >
              {f}
            </span>
          ))}
        </div>
      </div>
    </main>
  );
}
