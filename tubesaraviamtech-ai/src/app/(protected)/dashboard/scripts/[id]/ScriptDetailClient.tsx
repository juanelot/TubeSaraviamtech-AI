"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import ReactMarkdown from "react-markdown";
import { deleteScript } from "@/features/scripts/actions/deleteScript";
import type { GeneratedScript } from "@/features/scripts";

const DURATION_LABELS: Record<string, string> = {
  SHORT: "Corto (~1 min)",
  MEDIUM: "Medio (~5 min)",
  LONG: "Largo (~10 min)",
  EXTRA_LONG: "Extra largo (~30 min)",
  MARATHON_5H: "Maratón 5 horas",
  MARATHON_10H: "Épico 10 horas",
};

interface Props {
  script: GeneratedScript;
}

export function ScriptDetailClient({ script }: Props) {
  const router = useRouter();
  const [copied, setCopied] = useState(false);
  const [deleting, setDeleting] = useState(false);

  async function handleCopy() {
    await navigator.clipboard.writeText(script.content);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  async function handleDelete() {
    if (!confirm("¿Eliminar este guión? Esta acción no se puede deshacer.")) return;
    setDeleting(true);
    await deleteScript(script.id);
    router.push("/dashboard/scripts");
  }

  const formattedDate = new Date(script.createdAt).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "long",
    year: "numeric",
    hour: "2-digit",
    minute: "2-digit",
  });

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-white">{script.topic}</h1>
        <div className="flex flex-wrap items-center gap-3 mt-2">
          <span className="text-sm text-slate-500">{formattedDate}</span>
          <span className="rounded-full bg-violet-500/15 border border-violet-500/20 px-3 py-0.5 text-xs text-violet-400">
            {DURATION_LABELS[script.duration] ?? script.duration}
          </span>
          {script.wordCount > 0 && (
            <span className="text-xs text-slate-500">{script.wordCount} palabras</span>
          )}
        </div>
      </div>

      {/* Source video reference */}
      {script.sourceVideoThumb && script.sourceVideoTitle && (
        <div className="flex items-center gap-3 rounded-xl border border-indigo-500/20 bg-indigo-500/5 px-4 py-3">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={script.sourceVideoThumb}
            alt={script.sourceVideoTitle}
            className="h-14 w-24 rounded-lg object-cover flex-shrink-0"
          />
          <div>
            <p className="text-xs text-slate-500 mb-0.5">Basado en</p>
            <p className="text-sm text-slate-300">{script.sourceVideoTitle}</p>
            {script.sourceUrl && (
              <a
                href={script.sourceUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-indigo-400 hover:text-indigo-300 transition-colors"
              >
                Ver video original →
              </a>
            )}
          </div>
        </div>
      )}

      {/* Actions */}
      <div className="flex items-center gap-2">
        <button
          onClick={handleCopy}
          className="flex items-center gap-1.5 rounded-xl border border-white/10 bg-white/5 px-4 py-2 text-sm text-slate-300 hover:border-white/20 hover:bg-white/10 transition-all"
        >
          {copied ? "✓ Copiado" : "📋 Copiar guión"}
        </button>
        <button
          onClick={handleDelete}
          disabled={deleting}
          className="flex items-center gap-1.5 rounded-xl border border-red-500/20 bg-red-500/5 px-4 py-2 text-sm text-red-400 hover:border-red-500/40 hover:bg-red-500/10 transition-all disabled:opacity-50"
        >
          {deleting ? "Eliminando..." : "🗑️ Eliminar"}
        </button>
      </div>

      {/* Script content */}
      <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm p-6">
        <div className="prose prose-invert prose-sm max-w-none
          prose-headings:text-white prose-headings:font-semibold
          prose-h2:text-base prose-h2:mt-6 prose-h2:mb-2
          prose-h3:text-sm prose-h3:mt-4 prose-h3:mb-1 prose-h3:text-violet-300
          prose-p:text-slate-300 prose-p:leading-relaxed prose-p:my-2
          prose-strong:text-white prose-li:text-slate-300">
          <ReactMarkdown>{script.content}</ReactMarkdown>
        </div>
      </div>
    </div>
  );
}
