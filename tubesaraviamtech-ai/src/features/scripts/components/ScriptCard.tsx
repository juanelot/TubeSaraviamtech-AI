"use client";

import { useState } from "react";
import Link from "next/link";
import type { ScriptListItem } from "../types";
import { deleteScript } from "../actions/deleteScript";

const DURATION_LABELS: Record<string, string> = {
  SHORT: "Corto",
  MEDIUM: "Medio",
  LONG: "Largo",
  EXTRA_LONG: "Extra largo",
  MARATHON_5H: "Maratón 5h",
  MARATHON_10H: "Épico 10h",
};

interface ScriptCardProps {
  script: ScriptListItem;
  onDeleted: () => void;
}

export function ScriptCard({ script, onDeleted }: ScriptCardProps) {
  const [deleting, setDeleting] = useState(false);

  async function handleDelete() {
    if (!confirm("¿Eliminar este guión? Esta acción no se puede deshacer.")) return;
    setDeleting(true);
    await deleteScript(script.id);
    onDeleted();
  }

  const formattedDate = new Date(script.createdAt).toLocaleDateString("es-ES", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  });

  return (
    <div className="group rounded-xl border border-white/10 bg-white/[0.03] backdrop-blur-sm p-4 hover:border-white/20 hover:bg-white/[0.05] transition-all">
      <div className="flex items-start gap-3">
        {script.sourceVideoThumb && (
          // eslint-disable-next-line @next/next/no-img-element
          <img
            src={script.sourceVideoThumb}
            alt={script.sourceVideoTitle ?? script.topic}
            className="h-12 w-20 rounded-lg object-cover flex-shrink-0"
          />
        )}
        <div className="flex-1 min-w-0">
          <p className="text-sm font-medium text-white truncate">{script.topic}</p>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs text-slate-500">{formattedDate}</span>
            <span className="text-xs text-slate-600">·</span>
            <span className="text-xs rounded-full bg-violet-500/15 border border-violet-500/20 px-2 py-0.5 text-violet-400">
              {DURATION_LABELS[script.duration as keyof typeof DURATION_LABELS] ?? script.duration}
            </span>
            {script.wordCount > 0 && (
              <>
                <span className="text-xs text-slate-600">·</span>
                <span className="text-xs text-slate-500">{script.wordCount} palabras</span>
              </>
            )}
          </div>
        </div>
        <div className="flex items-center gap-1 flex-shrink-0">
          <Link
            href={`/dashboard/scripts/${script.id}`}
            className="rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:border-white/20 hover:bg-white/10 transition-all"
          >
            Ver
          </Link>
          <button
            onClick={handleDelete}
            disabled={deleting}
            className="rounded-lg border border-red-500/20 bg-red-500/5 px-3 py-1.5 text-xs text-red-400 hover:border-red-500/40 hover:bg-red-500/10 transition-all disabled:opacity-50"
          >
            {deleting ? "..." : "Eliminar"}
          </button>
        </div>
      </div>
    </div>
  );
}
