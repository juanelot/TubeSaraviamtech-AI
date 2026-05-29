"use client";

import { useState } from "react";
import { useAnalysisHistory } from "../hooks/useAnalysisHistory";
import type { AnalysisListItem } from "../hooks/useAnalysisHistory";
import { useQueryClient } from "@tanstack/react-query";
import { deleteAnalysis } from "../actions/deleteAnalysis";
import Image from "next/image";
import Link from "next/link";

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

export function AnalysisHistoryList() {
  const [page, setPage] = useState(1);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const { data, isLoading, error } = useAnalysisHistory(page);
  const queryClient = useQueryClient();

  async function handleDelete(e: React.MouseEvent, id: string) {
    e.preventDefault();
    e.stopPropagation();
    if (!confirm("¿Eliminar este análisis? No se puede deshacer.")) return;
    setDeletingId(id);
    await deleteAnalysis(id);
    setDeletingId(null);
    queryClient.invalidateQueries({ queryKey: ["analysis-history"] });
  }

  if (isLoading) {
    return (
      <div className="space-y-3">
        <h2 className="text-sm font-semibold text-white">Análisis Anteriores</h2>
        {[1, 2, 3].map((i) => (
          <div key={i} className="h-16 rounded-xl bg-white/[0.04] animate-pulse" />
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <div className="rounded-xl border border-red-500/20 bg-red-500/5 p-4 text-sm text-red-400">
        Error al cargar el historial.
      </div>
    );
  }

  if (!data || data.analyses.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-8 text-center">
        <p className="text-2xl mb-3">📊</p>
        <p className="text-sm text-slate-500">
          Aún no has analizado ningún canal. ¡Pega una URL arriba para comenzar!
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-semibold text-white">Análisis Anteriores</h2>
        <span className="text-xs text-slate-600">{data.total} total</span>
      </div>

      <div className="space-y-2">
        {data.analyses.map((item: AnalysisListItem) => (
          <div key={item.id} className="relative group">
            <Link
              href={`/dashboard/analyzer/${item.id}`}
              className="flex items-center gap-4 rounded-xl border border-white/[0.07] bg-white/[0.03] px-4 py-3 hover:border-violet-500/30 hover:bg-white/[0.06] transition-all group pr-12"
            >
              <div className="relative h-10 w-10 shrink-0 rounded-full overflow-hidden bg-white/5">
                {item.channelImage ? (
                  <Image src={item.channelImage} alt={item.channelName} fill className="object-cover" unoptimized />
                ) : (
                  <div className="w-full h-full flex items-center justify-center text-slate-600 text-sm">📺</div>
                )}
              </div>

              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium text-slate-200 truncate group-hover:text-white transition-colors">
                  {item.channelName}
                </p>
                <p className="text-xs text-slate-600">
                  {item.channelHandle && `${item.channelHandle} · `}
                  {formatNumber(item.subscriberCount)} subs · {item.totalVideos} videos
                </p>
              </div>

              <div className="shrink-0 text-right">
                <p className="text-xs text-slate-600">
                  {new Date(item.createdAt).toLocaleDateString("es-ES", { day: "numeric", month: "short" })}
                </p>
                <p className="text-xs text-violet-400 group-hover:text-violet-300 transition-colors mt-0.5">
                  Ver →
                </p>
              </div>
            </Link>

            <button
              onClick={(e) => handleDelete(e, item.id)}
              disabled={deletingId === item.id}
              title="Eliminar análisis"
              className="absolute right-3 top-1/2 -translate-y-1/2 opacity-0 group-hover:opacity-100 transition-opacity rounded-lg p-1.5 text-slate-600 hover:text-red-400 hover:bg-red-500/10 disabled:opacity-30"
            >
              {deletingId === item.id ? (
                <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                  <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v4l3-3-3-3v4a8 8 0 00-8 8h4z" />
                </svg>
              ) : (
                <svg className="h-4 w-4" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                  <polyline points="3 6 5 6 21 6" />
                  <path d="M19 6l-1 14a2 2 0 01-2 2H8a2 2 0 01-2-2L5 6" />
                  <path d="M10 11v6M14 11v6" />
                  <path d="M9 6V4a1 1 0 011-1h4a1 1 0 011 1v2" />
                </svg>
              )}
            </button>
          </div>
        ))}
      </div>

      {data.totalPages > 1 && (
        <div className="flex items-center justify-center gap-3 pt-2">
          <button
            onClick={() => setPage((p) => Math.max(1, p - 1))}
            disabled={page === 1}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            ← Anterior
          </button>
          <span className="text-xs text-slate-600">
            {page} / {data.totalPages}
          </span>
          <button
            onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
            disabled={page === data.totalPages}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-400 hover:text-white disabled:opacity-30 disabled:cursor-not-allowed transition"
          >
            Siguiente →
          </button>
        </div>
      )}
    </div>
  );
}
