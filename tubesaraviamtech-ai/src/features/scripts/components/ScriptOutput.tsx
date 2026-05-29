"use client";

import { useState } from "react";
import ReactMarkdown from "react-markdown";
import type { GenerateScriptState } from "../types";

interface ScriptOutputProps {
  state: GenerateScriptState;
  streamingText: string;
}

export function ScriptOutput({ state, streamingText }: ScriptOutputProps) {
  const [copied, setCopied] = useState(false);

  async function handleCopy() {
    const text = state.status === "success" && state.data ? state.data.content : streamingText;
    await navigator.clipboard.writeText(text);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  }

  if (state.status === "idle") return null;

  const displayText = state.status === "success" && state.data ? state.data.content : streamingText;
  const isStreaming = state.status === "streaming" || state.status === "loading";
  const isSuccess = state.status === "success";
  const isError = state.status === "error";

  return (
    <div className="rounded-2xl border border-white/10 bg-white/[0.03] backdrop-blur-sm overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between px-5 py-3 border-b border-white/5">
        <div className="flex items-center gap-2">
          <span className="text-sm font-medium text-slate-300">Guión generado</span>
          {isStreaming && (
            <span className="flex items-center gap-1 text-xs text-violet-400">
              <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-violet-400" />
              Escribiendo...
            </span>
          )}
          {isSuccess && state.data && (
            <span className="text-xs text-slate-500">{state.data.wordCount} palabras</span>
          )}
        </div>
        {(isSuccess || (isStreaming && streamingText.length > 0)) && (
          <button
            onClick={handleCopy}
            className="flex items-center gap-1.5 rounded-lg border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-slate-300 hover:border-white/20 hover:bg-white/10 transition-all"
          >
            {copied ? "✓ Copiado" : "📋 Copiar"}
          </button>
        )}
      </div>

      {/* Content */}
      <div className="px-5 py-4 max-h-[60vh] overflow-y-auto">
        {isError && (
          <p className="text-sm text-red-400">{state.error ?? "Error al generar el guión."}</p>
        )}

        {state.status === "loading" && !streamingText && (
          <div className="space-y-3">
            {[...Array(4)].map((_, i) => (
              <div key={i} className={`h-3 animate-pulse rounded bg-white/5 ${i === 3 ? "w-2/3" : "w-full"}`} />
            ))}
          </div>
        )}

        {displayText && (
          <div className="prose prose-invert prose-sm max-w-none
            prose-headings:text-white prose-headings:font-semibold
            prose-h2:text-base prose-h2:mt-6 prose-h2:mb-2
            prose-h3:text-sm prose-h3:mt-4 prose-h3:mb-1 prose-h3:text-violet-300
            prose-p:text-slate-300 prose-p:leading-relaxed prose-p:my-2
            prose-strong:text-white prose-li:text-slate-300">
            <ReactMarkdown>{displayText}</ReactMarkdown>
            {isStreaming && (
              <span className="inline-block h-4 w-0.5 animate-pulse bg-violet-400 ml-0.5 align-middle" />
            )}
          </div>
        )}
      </div>
    </div>
  );
}
