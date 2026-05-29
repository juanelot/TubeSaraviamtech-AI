"use client";

import { useState } from "react";
import { AnalyzerForm } from "@/features/analyzer/components/AnalyzerForm";
import { AnalysisDashboard } from "@/features/analyzer/components/AnalysisDashboard";
import { AnalysisHistoryList } from "@/features/analyzer/components/AnalysisHistoryList";
import type { ChannelAnalysisResult } from "@/features/analyzer/types";
import Link from "next/link";

export function AnalyzerPageClient() {
  const [result, setResult] = useState<ChannelAnalysisResult | null>(null);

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
            <Link href="/dashboard" className="text-base font-bold text-white hover:opacity-80 transition">
              Tube<span className="text-violet-400">Saraviamtech</span>{" "}
              <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">AI</span>
            </Link>
            <Link href="/dashboard" className="text-sm text-slate-500 hover:text-slate-300 transition">
              ← Dashboard
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-6 py-12 space-y-10">
          {/* Header */}
          <div>
            <h1 className="text-3xl font-bold text-white">Analizador de Canales</h1>
            <p className="mt-2 text-slate-500">
              Pega la URL de cualquier canal de YouTube para obtener un análisis completo con insights de IA.
            </p>
          </div>

          {/* Form */}
          <AnalyzerForm onSuccess={setResult} />

          {/* Result dashboard */}
          {result && (
            <div className="animate-fadeIn">
              <AnalysisDashboard data={result} />
            </div>
          )}

          {/* History */}
          {!result && <AnalysisHistoryList />}
        </main>
      </div>
    </div>
  );
}
