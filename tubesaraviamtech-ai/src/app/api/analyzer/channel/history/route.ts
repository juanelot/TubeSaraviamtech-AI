import { prisma } from "@/lib/prisma";
import { NextRequest, NextResponse } from "next/server";

export async function GET(request: NextRequest) {
  const { searchParams } = new URL(request.url);
  const page = Math.max(1, parseInt(searchParams.get("page") ?? "1"));
  const limit = Math.min(50, Math.max(1, parseInt(searchParams.get("limit") ?? "10")));
  const skip = (page - 1) * limit;

  const [analyses, total] = await Promise.all([
    prisma.channelAnalysis.findMany({
      orderBy: { createdAt: "desc" },
      skip,
      take: limit,
      select: {
        id: true,
        channelName: true,
        channelImage: true,
        channelHandle: true,
        subscriberCount: true,
        totalVideos: true,
        createdAt: true,
      },
    }),
    prisma.channelAnalysis.count(),
  ]);

  return NextResponse.json({
    success: true,
    data: {
      analyses: analyses.map((a: typeof analyses[number]) => ({ ...a, createdAt: a.createdAt.toISOString() })),
      total,
      page,
      totalPages: Math.ceil(total / limit),
    },
  });
}
