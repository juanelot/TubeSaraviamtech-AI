"use client";

import { useState, useEffect, useRef } from "react";
import { useAnalyzeChannel } from "../hooks/useAnalyzeChannel";
import type { ChannelAnalysisResult } from "../types";

interface AnalyzerFormProps {
  onSuccess?: (data: ChannelAnalysisResult) => void;
}

function isVideoUrl(url: string): boolean {
  try {
    const u = new URL(url);
    return u.pathname === "/watch" && !!u.searchParams.get("v");
  } catch {
    return false;
  }
}

export function AnalyzerForm({ onSuccess }: AnalyzerFormProps) {
  const { state, formAction, isPending } = useAnalyzeChannel();
  const [inputUrl, setInputUrl] = useState("");
  const [showVideoAlert, setShowVideoAlert] = useState(false);
  const notifiedId = useRef<string | null>(null);

  const handleUrlChange = (val: string) => {
    setInputUrl(val);
    setShowVideoAlert(val.length > 10 && isVideoUrl(val));
  };

  useEffect(() => {
    if (state.status === "success" && state.data && onSuccess) {
      const id = state.data.id;
      if (notifiedId.current !== id) {
        notifiedId.current = id;
        onSuccess(state.data);
      }
    }
  }, [state, onSuccess]);

  const progressLabel = isPending
    ? "Analizando canal..."
    : state.status === "loading"
    ? "Obteniendo datos del canal..."
    : null;

  return (
    <div className="w-full max-w-2xl mx-auto">
      {/* Video URL alert */}
      {showVideoAlert && (
        <div className="mb-4 rounded-xl border border-amber-500/30 bg-amber-500/10 px-4 py-3 text-sm text-amber-300">
          Parece que pegaste un video. Puedes continuar — el sistema detectará y analizará el canal del creador.
        </div>
      )}

      {/* Rate limit banner */}
      {state.status === "rate_limited" && (
        <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3">
          <p className="text-sm font-medium text-red-300">{state.error}</p>
          <p className="mt-1 text-xs text-red-400">
            Análisis restantes: {state.rateLimitInfo?.remaining ?? 0} / {state.rateLimitInfo?.limit ?? 3}
          </p>
          <a
            href="/dashboard/billing"
            className="mt-2 inline-block text-xs text-violet-400 hover:text-violet-300 underline"
          >
            Actualizar a PRO — Análisis ilimitados →
          </a>
        </div>
      )}

      {/* Error banner */}
      {state.status === "error" && (
        <div className="mb-4 rounded-xl border border-red-500/30 bg-red-500/10 px-4 py-3 text-sm text-red-300">
          {state.error}
        </div>
      )}

      <form action={formAction} className="space-y-3">
        <div className="flex gap-3">
          <input
            type="url"
            name="url"
            value={inputUrl}
            onChange={(e) => handleUrlChange(e.target.value)}
            placeholder="https://youtube.com/@canal o https://youtube.com/channel/UC..."
            required
            disabled={isPending}
            className="flex-1 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-500 backdrop-blur-sm focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/30 disabled:opacity-50"
          />
          <button
            type="submit"
            disabled={isPending || state.status === "rate_limited"}
            className="shrink-0 rounded-xl bg-violet-600 px-6 py-3 text-sm font-semibold text-white hover:bg-violet-500 active:scale-95 transition-all disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isPending ? "Analizando..." : "Analizar Canal"}
          </button>
        </div>

        {/* Progress indicator */}
        {isPending && (
          <div className="flex items-center gap-3 rounded-xl border border-violet-500/20 bg-violet-500/5 px-4 py-3">
            <div className="h-4 w-4 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
            <span className="text-sm text-violet-300">{progressLabel}</span>
          </div>
        )}
      </form>
    </div>
  );
}
