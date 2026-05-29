"use client";

import { useState, useCallback } from "react";
import Link from "next/link";
import { ScriptGeneratorForm } from "@/features/scripts/components/ScriptGeneratorForm";
import { ScriptOutput } from "@/features/scripts/components/ScriptOutput";
import { ScriptHistoryList } from "@/features/scripts/components/ScriptHistoryList";
import type { GenerateScriptState, ScriptDuration } from "@/features/scripts";

async function resolveVideoUrl(url: string) {
  const res = await fetch("/api/scripts/resolve-url", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ url }),
  });
  if (!res.ok) return null;
  return res.json() as Promise<{ topic: string; videoTitle: string; videoThumb: string }>;
}

export default function ScriptsPage() {
  const [state, setState] = useState<GenerateScriptState>({ status: "idle" });
  const [streamingText, setStreamingText] = useState("");

  const handleGenerate = useCallback(async (formData: {
    topic: string;
    duration: ScriptDuration;
    sourceUrl?: string;
    sourceVideoTitle?: string;
    sourceVideoThumb?: string;
  }) => {
    setState({ status: "loading" });
    setStreamingText("");

    try {
      const res = await fetch("/api/scripts/generate", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(formData),
      });

      if (!res.ok || !res.body) {
        throw new Error("Error al conectar con el servidor.");
      }

      setState({ status: "streaming" });
      const reader = res.body.getReader();
      const decoder = new TextDecoder();
      let accumulated = "";

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        const lines = chunk.split("\n");

        for (const line of lines) {
          if (!line.startsWith("data: ")) continue;
          const rawJson = line.slice(6).trim();
          if (!rawJson) continue;

          let event: { type: string; text?: string; scriptId?: string; wordCount?: number; error?: string };
          try {
            event = JSON.parse(rawJson);
          } catch {
            continue;
          }

          if (event.type === "chunk" && event.text) {
            accumulated += event.text;
            setStreamingText(accumulated);
          } else if (event.type === "done" && event.scriptId) {
            setState({
              status: "success",
              data: {
                id: event.scriptId,
                topic: formData.topic,
                duration: formData.duration,
                content: accumulated,
                wordCount: event.wordCount ?? 0,
                sourceUrl: formData.sourceUrl,
                sourceVideoTitle: formData.sourceVideoTitle,
                sourceVideoThumb: formData.sourceVideoThumb,
                createdAt: new Date().toISOString(),
              },
            });
          } else if (event.type === "error") {
            setState({ status: "error", error: event.error });
          }
        }
      }
    } catch (err) {
      setState({ status: "error", error: err instanceof Error ? err.message : "Error desconocido." });
    }
  }, []);

  const isGenerating = state.status === "loading" || state.status === "streaming";

  return (
    <div className="relative min-h-screen bg-[#0F172A] overflow-hidden">
      {/* Glow orbs */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-10%] right-[10%] w-[500px] h-[500px] rounded-full bg-violet-600/15 blur-[120px]" />
        <div className="absolute bottom-[-5%] left-[5%] w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-[100px]" />
      </div>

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
            <Link href="/dashboard" className="text-base font-bold text-white hover:opacity-80 transition-opacity">
              Tube<span className="text-violet-400">Saraviamtech</span>{" "}
              <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">AI</span>
            </Link>
            <Link href="/dashboard" className="text-sm text-slate-500 hover:text-slate-300 transition-colors">
              ← Dashboard
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-6 py-12">
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-white">✍️ Generador de Guiones</h1>
            <p className="mt-2 text-slate-500">Genera guiones estructurados para YouTube con IA en segundos.</p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
            {/* Form panel */}
            <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm p-6">
              <h2 className="text-sm font-semibold text-slate-300 mb-5 uppercase tracking-wide">Configuración</h2>
              <ScriptGeneratorForm
                onSubmit={handleGenerate}
                isGenerating={isGenerating}
                onResolveUrl={resolveVideoUrl}
              />

              {state.status === "error" && (
                <div className="mt-4 rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
                  <p className="text-sm text-red-400">{state.error}</p>
                  <button
                    onClick={() => setState({ status: "idle" })}
                    className="mt-2 text-xs text-red-400 underline"
                  >
                    Reintentar
                  </button>
                </div>
              )}
            </div>

            {/* Output panel */}
            <div>
              <ScriptOutput state={state} streamingText={streamingText} />
              {state.status === "success" && state.data && (
                <div className="mt-3 flex gap-2">
                  <Link
                    href={`/dashboard/scripts/${state.data.id}`}
                    className="text-xs text-violet-400 hover:text-violet-300 transition-colors"
                  >
                    Ver guión guardado →
                  </Link>
                </div>
              )}
            </div>
          </div>

          {/* History section */}
          <div className="mt-14">
            <h2 className="text-lg font-semibold text-white mb-6">Guiones anteriores</h2>
            <ScriptHistoryList />
          </div>
        </main>
      </div>
    </div>
  );
}

