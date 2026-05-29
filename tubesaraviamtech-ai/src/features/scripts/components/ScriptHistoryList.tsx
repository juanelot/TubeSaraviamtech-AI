"use client";

import { useScriptHistory } from "../hooks/useScriptHistory";
import { ScriptCard } from "./ScriptCard";

export function ScriptHistoryList() {
  const { scripts, hasMore, loadMore, isLoading, error, invalidate } = useScriptHistory();

  if (isLoading) {
    return (
      <div className="space-y-3">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="h-20 animate-pulse rounded-xl bg-white/5" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/10 px-4 py-3">
        <p className="text-sm text-red-400">Error al cargar el historial.</p>
      </div>
    );
  }

  if (scripts.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm p-6">
        <p className="text-sm text-slate-500">
          No hay guiones generados aún. Crea tu primer guión arriba.
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-3">
      {scripts.map((script) => (
        <ScriptCard key={script.id} script={script} onDeleted={invalidate} />
      ))}
      {hasMore && (
        <button
          onClick={loadMore}
          className="w-full rounded-xl border border-white/10 bg-white/5 py-3 text-sm text-slate-400 hover:border-white/20 hover:bg-white/[0.08] transition-all"
        >
          Cargar más
        </button>
      )}
    </div>
  );
}
