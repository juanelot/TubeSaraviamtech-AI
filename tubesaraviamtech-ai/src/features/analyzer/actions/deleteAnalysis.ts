"use server";

import { prisma } from "@/lib/prisma";

export async function deleteAnalysis(id: string): Promise<{ error?: string }> {
  const analysis = await prisma.channelAnalysis.findUnique({ where: { id } });
  if (!analysis) return { error: "Análisis no encontrado." };

  await prisma.channelAnalysis.delete({ where: { id } });
  return {};
}
