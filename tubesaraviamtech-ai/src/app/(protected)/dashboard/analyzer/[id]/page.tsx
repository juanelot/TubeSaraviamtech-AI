import { notFound } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { AnalysisDashboard } from "@/features/analyzer/components/AnalysisDashboard";
import type { ChannelAnalysisResult, ChannelReport, AIInsight } from "@/features/analyzer/types";
import Link from "next/link";

interface Props {
  params: Promise<{ id: string }>;
}

export default async function AnalysisDetailPage({ params }: Props) {
  const { id } = await params;
  const analysis = await prisma.channelAnalysis.findFirst({
    where: { id },
  });

  if (!analysis) notFound();

  const data: ChannelAnalysisResult = {
    id: analysis.id,
    channelName: analysis.channelName,
    channelImage: analysis.channelImage,
    channelHandle: analysis.channelHandle,
    subscriberCount: analysis.subscriberCount,
    totalVideos: analysis.totalVideos,
    viewCount: analysis.viewCount,
    reportData: JSON.parse(analysis.reportData) as ChannelReport,
    aiInsights: JSON.parse(analysis.aiInsights) as AIInsight[],
    createdAt: analysis.createdAt.toISOString(),
  };

  return (
    <div className="relative min-h-screen bg-[#0F172A] overflow-hidden">
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute top-[-10%] right-[10%] w-[500px] h-[500px] rounded-full bg-violet-600/15 blur-[120px]" />
        <div className="absolute bottom-[-5%] left-[5%] w-[400px] h-[400px] rounded-full bg-indigo-600/10 blur-[100px]" />
      </div>
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.02]"
        style={{
          backgroundImage:
            "linear-gradient(rgba(255,255,255,1) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,1) 1px, transparent 1px)",
          backgroundSize: "40px 40px",
        }}
      />

      <div className="relative z-10">
        <header className="border-b border-white/5 bg-white/[0.02] backdrop-blur-xl">
          <div className="mx-auto max-w-7xl px-6 py-4 flex items-center justify-between">
            <Link href="/dashboard" className="text-base font-bold text-white hover:opacity-80 transition">
              Tube<span className="text-violet-400">Saraviamtech</span>{" "}
              <span className="bg-gradient-to-r from-violet-400 to-indigo-400 bg-clip-text text-transparent">AI</span>
            </Link>
            <Link href="/dashboard/analyzer" className="text-sm text-slate-500 hover:text-slate-300 transition">
              ← Analizador
            </Link>
          </div>
        </header>

        <main className="mx-auto max-w-7xl px-6 py-12 space-y-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">{data.channelName}</h1>
              <p className="text-sm text-slate-500 mt-1">
                Análisis del {new Date(data.createdAt).toLocaleDateString("es-ES", { dateStyle: "long" })}
              </p>
            </div>
          </div>
          <AnalysisDashboard data={data} />
        </main>
      </div>
    </div>
  );
}
