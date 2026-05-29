import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(req: NextRequest) {
  const { searchParams } = new URL(req.url);
  const limit = Math.min(Number(searchParams.get("limit") ?? "20"), 50);
  const offset = Math.max(Number(searchParams.get("offset") ?? "0"), 0);

  const [scripts, total] = await Promise.all([
    prisma.script.findMany({
      select: {
        id: true,
        topic: true,
        duration: true,
        wordCount: true,
        sourceVideoTitle: true,
        sourceVideoThumb: true,
        createdAt: true,
      },
      orderBy: { createdAt: "desc" },
      take: limit,
      skip: offset,
    }),
    prisma.script.count(),
  ]);

  return NextResponse.json({ scripts, total });
}
