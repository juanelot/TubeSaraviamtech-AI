import type { TopVideo } from "../types";
import Image from "next/image";

interface TopVideosTableProps {
  videos: TopVideo[];
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

function formatDuration(s: number): string {
  const m = Math.floor(s / 60);
  const sec = s % 60;
  return `${m}:${sec.toString().padStart(2, "0")}`;
}

export function TopVideosTable({ videos }: TopVideosTableProps) {
  if (videos.length === 0) {
    return (
      <div className="rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-sm text-slate-500">
        No hay videos disponibles para este canal.
      </div>
    );
  }

  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm overflow-hidden">
      <div className="px-6 py-4 border-b border-white/5">
        <h3 className="text-sm font-semibold text-white">Top {videos.length} Videos por Views</h3>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-sm">
          <thead>
            <tr className="border-b border-white/5 text-xs text-slate-500 uppercase tracking-wide">
              <th className="text-left px-6 py-3">#</th>
              <th className="text-left px-4 py-3">Video</th>
              <th className="text-right px-4 py-3">Views</th>
              <th className="text-right px-4 py-3">Likes</th>
              <th className="text-right px-4 py-3">Engagement</th>
              <th className="text-right px-6 py-3">Duración</th>
            </tr>
          </thead>
          <tbody>
            {videos.map((video, i) => (
              <tr key={video.videoId} className="border-b border-white/[0.04] hover:bg-white/[0.03] transition-colors">
                <td className="px-6 py-3 text-slate-600 font-mono text-xs">{i + 1}</td>
                <td className="px-4 py-3">
                  <a
                    href={`https://youtube.com/watch?v=${video.videoId}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-3 group"
                  >
                    <div className="relative h-10 w-16 shrink-0 rounded overflow-hidden bg-white/5">
                      {video.thumbnailUrl ? (
                        <Image
                          src={video.thumbnailUrl}
                          alt={video.title}
                          fill
                          className="object-cover"
                          unoptimized
                        />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-600 text-xs">📹</div>
                      )}
                    </div>
                    <span className="text-slate-300 group-hover:text-white transition-colors line-clamp-2 text-xs leading-tight max-w-[200px]">
                      {video.title}
                    </span>
                  </a>
                </td>
                <td className="px-4 py-3 text-right text-slate-300 font-medium">{formatNumber(video.viewCount)}</td>
                <td className="px-4 py-3 text-right text-slate-500">{formatNumber(video.likeCount)}</td>
                <td className="px-4 py-3 text-right">
                  <span className="text-xs font-medium text-emerald-400">
                    {(video.engagementRate * 100).toFixed(2)}%
                  </span>
                </td>
                <td className="px-6 py-3 text-right text-slate-500 font-mono text-xs">
                  {formatDuration(video.durationSeconds)}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
