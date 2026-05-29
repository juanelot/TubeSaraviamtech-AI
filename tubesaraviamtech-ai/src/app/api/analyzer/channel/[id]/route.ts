import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(
  _request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const analysis = await prisma.channelAnalysis.findFirst({
    where: { id },
  });

  if (!analysis) {
    return NextResponse.json({ success: false, error: "NOT_FOUND", message: "Análisis no encontrado." }, { status: 404 });
  }

  return NextResponse.json({
    success: true,
    data: {
      id: analysis.id,
      channelName: analysis.channelName,
      channelImage: analysis.channelImage,
      channelHandle: analysis.channelHandle,
      subscriberCount: analysis.subscriberCount,
      totalVideos: analysis.totalVideos,
      viewCount: analysis.viewCount,
      reportData: JSON.parse(analysis.reportData),
      aiInsights: JSON.parse(analysis.aiInsights),
      createdAt: analysis.createdAt.toISOString(),
    },
  });
}
