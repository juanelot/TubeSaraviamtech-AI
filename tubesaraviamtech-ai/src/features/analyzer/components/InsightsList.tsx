import type { AIInsight } from "../types";

interface InsightsListProps {
  insights: AIInsight[];
}

const CATEGORY_LABELS: Record<AIInsight["category"], string> = {
  titles: "Títulos",
  duration: "Duración",
  schedule: "Horarios",
  engagement: "Engagement",
  content: "Contenido",
  growth: "Crecimiento",
};

const CATEGORY_COLORS: Record<AIInsight["category"], string> = {
  titles: "bg-violet-500/10 border-violet-500/20 text-violet-300",
  duration: "bg-blue-500/10 border-blue-500/20 text-blue-300",
  schedule: "bg-amber-500/10 border-amber-500/20 text-amber-300",
  engagement: "bg-emerald-500/10 border-emerald-500/20 text-emerald-300",
  content: "bg-rose-500/10 border-rose-500/20 text-rose-300",
  growth: "bg-indigo-500/10 border-indigo-500/20 text-indigo-300",
};

const CONFIDENCE_ICONS: Record<AIInsight["confidence"], string> = {
  high: "🟢",
  medium: "🟡",
  low: "🔴",
};

export function InsightsList({ insights }: InsightsListProps) {
  if (insights.length === 0) return null;

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-6">
      <div className="flex items-center gap-2 mb-5">
        <span className="text-lg">🤖</span>
        <h3 className="text-sm font-semibold text-white">Insights de IA</h3>
        <span className="ml-auto text-xs text-slate-600">{insights.length} análisis</span>
      </div>

      <div className="space-y-4">
        {insights.map((insight) => (
          <div
            key={insight.id}
            className="rounded-xl border border-white/[0.06] bg-white/[0.03] p-4 hover:border-white/10 transition-colors"
          >
            <div className="flex items-start justify-between gap-3 mb-2">
              <span
                className={`inline-block rounded-full border px-2.5 py-0.5 text-xs font-medium ${CATEGORY_COLORS[insight.category]}`}
              >
                {CATEGORY_LABELS[insight.category]}
              </span>
              <span className="text-xs shrink-0" title={`Confianza: ${insight.confidence}`}>
                {CONFIDENCE_ICONS[insight.confidence]}
              </span>
            </div>

            <p className="text-sm text-slate-200 leading-relaxed">{insight.observation}</p>
            <p className="mt-2 text-xs text-slate-500 leading-relaxed border-l-2 border-violet-500/30 pl-3">
              💡 {insight.recommendation}
            </p>

            {insight.dataPoints.length > 0 && (
              <div className="mt-2 flex flex-wrap gap-1.5">
                {insight.dataPoints.map((dp, i) => (
                  <span key={i} className="rounded bg-white/[0.04] px-2 py-0.5 text-xs text-slate-600">
                    {dp}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
