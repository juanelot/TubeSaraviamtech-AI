import type { ChannelReport, TopVideo } from "../types";

interface MetricsCardsProps {
  metrics: ChannelReport["metrics"];
  topVideos: TopVideo[];
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

function formatDuration(seconds: number): string {
  const m = Math.floor(seconds / 60);
  const s = seconds % 60;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

export function MetricsCards({ metrics, topVideos }: MetricsCardsProps) {
  const bestVideo = topVideos[0];

  const cards = [
    {
      icon: "👁️",
      label: "Views Promedio",
      value: formatNumber(metrics.averageViews),
      sub: "por video (top 10)",
    },
    {
      icon: "🏆",
      label: "Mejor Video",
      value: formatNumber(bestVideo?.viewCount ?? 0),
      sub: bestVideo ? bestVideo.title.slice(0, 30) + (bestVideo.title.length > 30 ? "…" : "") : "—",
    },
    {
      icon: "💬",
      label: "Engagement Rate",
      value: `${(metrics.averageEngagementRate * 100).toFixed(2)}%`,
      sub: "likes + comentarios / views",
    },
    {
      icon: "⏱️",
      label: "Duración Promedio",
      value: formatDuration(metrics.averageDurationSeconds),
      sub: `mejor día: ${metrics.bestPublishDay}`,
    },
  ];

  return (
    <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
      {cards.map((card) => (
        <div
          key={card.label}
          className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-5 hover:border-violet-500/20 transition-colors"
        >
          <div className="text-2xl mb-3">{card.icon}</div>
          <p className="text-2xl font-bold text-white">{card.value}</p>
          <p className="text-xs font-medium text-slate-400 mt-1">{card.label}</p>
          <p className="text-xs text-slate-600 mt-0.5 truncate">{card.sub}</p>
        </div>
      ))}
    </div>
  );
}
