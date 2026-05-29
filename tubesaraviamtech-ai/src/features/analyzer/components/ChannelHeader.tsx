import type { ChannelAnalysisResult } from "../types";
import Image from "next/image";

interface ChannelHeaderProps {
  data: Pick<ChannelAnalysisResult, "channelName" | "channelImage" | "channelHandle" | "subscriberCount" | "totalVideos" | "viewCount">;
}

function formatNumber(n: number): string {
  if (n >= 1_000_000) return `${(n / 1_000_000).toFixed(1)}M`;
  if (n >= 1_000) return `${(n / 1_000).toFixed(1)}K`;
  return n.toLocaleString();
}

export function ChannelHeader({ data }: ChannelHeaderProps) {
  return (
    <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-6">
      <div className="flex items-center gap-5">
        {data.channelImage ? (
          <div className="relative h-16 w-16 shrink-0 rounded-full overflow-hidden ring-2 ring-violet-500/30">
            <Image
              src={data.channelImage}
              alt={data.channelName}
              fill
              className="object-cover"
              unoptimized
            />
          </div>
        ) : (
          <div className="h-16 w-16 shrink-0 rounded-full bg-violet-500/20 flex items-center justify-center text-2xl">
            📺
          </div>
        )}

        <div className="min-w-0">
          <h2 className="text-xl font-bold text-white truncate">{data.channelName}</h2>
          {data.channelHandle && (
            <p className="text-sm text-slate-500 mt-0.5">{data.channelHandle}</p>
          )}
        </div>
      </div>

      <div className="mt-5 grid grid-cols-3 gap-4">
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-center">
          <p className="text-xl font-bold text-white">
            {data.subscriberCount > 0 ? formatNumber(data.subscriberCount) : "—"}
          </p>
          <p className="text-xs text-slate-500 mt-0.5">Suscriptores</p>
        </div>
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-center">
          <p className="text-xl font-bold text-white">{formatNumber(data.totalVideos)}</p>
          <p className="text-xs text-slate-500 mt-0.5">Videos</p>
        </div>
        <div className="rounded-xl bg-white/[0.03] border border-white/5 p-3 text-center">
          <p className="text-xl font-bold text-white">{formatNumber(data.viewCount)}</p>
          <p className="text-xs text-slate-500 mt-0.5">Views totales</p>
        </div>
      </div>
    </div>
  );
}
