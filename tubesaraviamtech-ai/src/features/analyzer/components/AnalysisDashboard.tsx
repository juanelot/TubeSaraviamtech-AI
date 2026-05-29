import type { ChannelAnalysisResult } from "../types";
import { ChannelHeader } from "./ChannelHeader";
import { MetricsCards } from "./MetricsCards";
import { TopVideosTable } from "./TopVideosTable";
import { PublishDayChart } from "./PublishDayChart";
import { InsightsList } from "./InsightsList";

interface AnalysisDashboardProps {
  data: ChannelAnalysisResult;
}

export function AnalysisDashboard({ data }: AnalysisDashboardProps) {
  return (
    <div className="space-y-6">
      <ChannelHeader data={data} />
      <MetricsCards metrics={data.reportData.metrics} topVideos={data.reportData.topVideos} />

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopVideosTable videos={data.reportData.topVideos} />
        <div className="space-y-6">
          <PublishDayChart distribution={data.reportData.publishDayDistribution} />
          {data.reportData.dominantKeywords.length > 0 && (
            <div className="rounded-2xl border border-white/10 bg-white/5 backdrop-blur-sm p-5">
              <h3 className="text-sm font-semibold text-white mb-3">Keywords Dominantes</h3>
              <div className="flex flex-wrap gap-2">
                {data.reportData.dominantKeywords.slice(0, 8).map((kw) => (
                  <span
                    key={kw}
                    className="rounded-full bg-violet-500/10 border border-violet-500/20 px-3 py-0.5 text-xs text-violet-300"
                  >
                    {kw}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {data.aiInsights.length > 0 && (
        <InsightsList insights={data.aiInsights} />
      )}
    </div>
  );
}
