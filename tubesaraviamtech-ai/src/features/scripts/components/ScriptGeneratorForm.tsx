"use client";

import { useState } from "react";
import type { ScriptDuration } from "../types";

interface VideoPreview {
  videoTitle: string;
  videoThumb: string;
  sourceUrl: string;
}

interface ScriptGeneratorFormProps {
  onSubmit: (data: {
    topic: string;
    duration: ScriptDuration;
    sourceUrl?: string;
    sourceVideoTitle?: string;
    sourceVideoThumb?: string;
  }) => void;
  isGenerating: boolean;
  onResolveUrl?: (url: string) => Promise<{ topic: string; videoTitle: string; videoThumb: string } | null>;
}

const DURATION_OPTIONS: { value: ScriptDuration; label: string; desc: string; badge?: string }[] = [
  { value: "SHORT", label: "Corto", desc: "~1 min · 180 palabras" },
  { value: "MEDIUM", label: "Medio", desc: "~5 min · 850 palabras" },
  { value: "LONG", label: "Largo", desc: "~10 min · 1800 palabras" },
  { value: "EXTRA_LONG", label: "Extra largo", desc: "~30 min · 3500 palabras" },
  { value: "MARATHON_5H", label: "Maratón 5h", desc: "Estructura maestra completa", badge: "PRO" },
  { value: "MARATHON_10H", label: "Épico 10h", desc: "Producción extendida", badge: "PRO" },
];

export function ScriptGeneratorForm({ onSubmit, isGenerating, onResolveUrl }: ScriptGeneratorFormProps) {
  const [topic, setTopic] = useState("");
  const [duration, setDuration] = useState<ScriptDuration>("MEDIUM");
  const [urlInput, setUrlInput] = useState("");
  const [videoPreview, setVideoPreview] = useState<VideoPreview | null>(null);
  const [urlError, setUrlError] = useState("");
  const [urlLoading, setUrlLoading] = useState(false);
  const [topicError, setTopicError] = useState("");

  async function handleUrlBlur() {
    if (!urlInput.trim() || !onResolveUrl) return;
    setUrlError("");
    setUrlLoading(true);
    try {
      const result = await onResolveUrl(urlInput.trim());
      if (result) {
        setVideoPreview({ videoTitle: result.videoTitle, videoThumb: result.videoThumb, sourceUrl: urlInput.trim() });
        setTopic(result.topic);
        setTopicError("");
      } else {
        setUrlError("No se pudo obtener información del video. Verifica la URL.");
        setVideoPreview(null);
      }
    } catch {
      setUrlError("URL inválida o video no disponible.");
      setVideoPreview(null);
    } finally {
      setUrlLoading(false);
    }
  }

  function handleUrlClear() {
    setUrlInput("");
    setVideoPreview(null);
    setUrlError("");
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    if (topic.trim().length < 3) {
      setTopicError("El tema debe tener al menos 3 caracteres.");
      return;
    }
    setTopicError("");
    onSubmit({
      topic: topic.trim(),
      duration,
      sourceUrl: videoPreview?.sourceUrl,
      sourceVideoTitle: videoPreview?.videoTitle,
      sourceVideoThumb: videoPreview?.videoThumb,
    });
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      {/* URL input */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">
          URL de YouTube <span className="text-slate-500 font-normal">(opcional)</span>
        </label>
        <div className="relative">
          <input
            type="url"
            value={urlInput}
            onChange={(e) => { setUrlInput(e.target.value); setVideoPreview(null); setUrlError(""); }}
            onBlur={handleUrlBlur}
            placeholder="https://www.youtube.com/watch?v=..."
            disabled={isGenerating}
            className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-600 focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50 disabled:opacity-50"
          />
          {urlLoading && (
            <div className="absolute right-3 top-1/2 -translate-y-1/2 h-4 w-4 animate-spin rounded-full border-2 border-violet-400 border-t-transparent" />
          )}
          {videoPreview && !urlLoading && (
            <button
              type="button"
              onClick={handleUrlClear}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-500 hover:text-slate-300"
            >
              ✕
            </button>
          )}
        </div>
        {urlError && <p className="mt-1 text-xs text-red-400">{urlError}</p>}

        {/* Video preview */}
        {videoPreview && (
          <div className="mt-3 flex items-center gap-3 rounded-xl border border-violet-500/20 bg-violet-500/5 px-3 py-2">
            {/* eslint-disable-next-line @next/next/no-img-element */}
            <img
              src={videoPreview.videoThumb}
              alt={videoPreview.videoTitle}
              className="h-12 w-20 rounded-lg object-cover flex-shrink-0"
            />
            <p className="text-xs text-slate-300 line-clamp-2">{videoPreview.videoTitle}</p>
          </div>
        )}
      </div>

      {/* Topic input */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-2">
          Tema del guión <span className="text-red-400">*</span>
        </label>
        <textarea
          value={topic}
          onChange={(e) => { setTopic(e.target.value); setTopicError(""); }}
          placeholder="Ej: Cómo crecer en YouTube en 2025 sin gastar dinero en publicidad"
          rows={2}
          maxLength={200}
          disabled={isGenerating}
          className="w-full rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white placeholder-slate-600 resize-none focus:border-violet-500/50 focus:outline-none focus:ring-1 focus:ring-violet-500/50 disabled:opacity-50"
        />
        <div className="flex items-center justify-between mt-1">
          {topicError ? (
            <p className="text-xs text-red-400">{topicError}</p>
          ) : (
            <span />
          )}
          <span className="text-xs text-slate-600">{topic.length}/200</span>
        </div>
      </div>

      {/* Duration selector */}
      <div>
        <label className="block text-sm font-medium text-slate-300 mb-3">Duración objetivo</label>
        <div className="grid grid-cols-3 gap-2">
          {DURATION_OPTIONS.map((opt) => (
            <button
              key={opt.value}
              type="button"
              onClick={() => setDuration(opt.value)}
              disabled={isGenerating}
              className={`relative rounded-xl border px-3 py-3 text-left transition-all disabled:opacity-50 ${
                duration === opt.value
                  ? "border-violet-500/60 bg-violet-500/15 text-white"
                  : "border-white/10 bg-white/5 text-slate-400 hover:border-white/20 hover:bg-white/[0.08]"
              }`}
            >
              {opt.badge && (
                <span className="absolute -top-1.5 -right-1.5 rounded-full bg-amber-500 px-1.5 py-0.5 text-[9px] font-bold text-black leading-none">
                  {opt.badge}
                </span>
              )}
              <div className="text-sm font-semibold">{opt.label}</div>
              <div className="text-xs text-slate-500 mt-0.5">{opt.desc}</div>
            </button>
          ))}
        </div>
        {(duration === "MARATHON_5H" || duration === "MARATHON_10H") && (
          <p className="mt-2 text-xs text-amber-400/80">
            ⚡ Modo producción: genera la estructura maestra completa del video con módulos detallados, guiones de intro/cierre y notas de grabación.
          </p>
        )}
      </div>

      {/* Submit */}
      <button
        type="submit"
        disabled={isGenerating || topic.trim().length < 3}
        className="w-full rounded-xl bg-gradient-to-r from-violet-600 to-indigo-600 px-6 py-3 text-sm font-semibold text-white transition-all hover:from-violet-500 hover:to-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isGenerating ? (
          <span className="flex items-center justify-center gap-2">
            <span className="h-4 w-4 animate-spin rounded-full border-2 border-white border-t-transparent" />
            Generando guión...
          </span>
        ) : (
          "✍️ Generar guión"
        )}
      </button>
    </form>
  );
}
