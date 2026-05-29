"use server";

import { prisma } from "@/lib/prisma";
import {
  parseYouTubeUrl,
  resolveChannelId,
  fetchChannelData,
  fetchTopVideos,
  calculateMetrics,
} from "@/services/youtube/channelService";
import { generateChannelInsights } from "@/services/ai/channelInsights";
import type { AnalyzeState } from "../types";

export async function analyzeChannel(
  prevState: AnalyzeState,
  formData: FormData
): Promise<AnalyzeState> {
  const url = (formData.get("url") as string)?.trim();

  if (!url) {
    return { status: "error", error: "Por favor ingresa una URL de canal de YouTube." };
  }

  // Parse URL
  const parsed = parseYouTubeUrl(url);
  if (parsed.type === "invalid") {
    return { status: "error", error: "La URL ingresada no es válida. Por favor usa una URL de YouTube." };
  }

  // Resolve channel ID
  let channelId: string | null;
  try {
    channelId = await resolveChannelId(parsed);
  } catch {
    return { status: "error", error: "No se pudo conectar con YouTube. Intenta de nuevo más tarde." };
  }

  if (!channelId) {
    return { status: "error", error: "No pudimos acceder a este canal. Puede ser privado o haber sido eliminado." };
  }

  // Fetch channel data
  let channelData;
  try {
    channelData = await fetchChannelData(channelId);
  } catch (err: unknown) {
    const msg = err instanceof Error ? err.message : "";
    if (msg.includes("quotaExceeded")) {
      return { status: "error", error: "Se ha excedido la cuota de YouTube. Intenta mañana." };
    }
    return { status: "error", error: "Error al obtener datos del canal. Intenta de nuevo." };
  }

  if (!channelData) {
    return { status: "error", error: "No pudimos acceder a este canal. Puede ser privado o haber sido eliminado." };
  }

  const uploadsPlaylistId = channelData.contentDetails?.relatedPlaylists?.uploads;
  if (!uploadsPlaylistId) {
    return { status: "error", error: "Este canal no tiene videos públicos accesibles." };
  }

  // Fetch videos
  let videos;
  try {
    videos = await fetchTopVideos(channelId, uploadsPlaylistId);
  } catch {
    return { status: "error", error: "Error al obtener los videos del canal. Intenta de nuevo." };
  }

  // Calculate metrics
  const reportData = calculateMetrics(channelData, videos);

  // Generate AI insights
  let aiInsights: import("../types").AIInsight[] = [];
  try {
    aiInsights = await generateChannelInsights(reportData, channelData.snippet.title);
  } catch (err) {
    console.error("[analyzeChannel] AI insights failed:", err);
    // AI insights failure is non-fatal — continue without them
  }

  // Save to DB
  const channelName = channelData.snippet.title;
  const channelImage =
    channelData.snippet.thumbnails?.high?.url ??
    channelData.snippet.thumbnails?.medium?.url ??
    channelData.snippet.thumbnails?.default?.url ??
    null;
  const channelHandle = channelData.snippet.customUrl
    ? channelData.snippet.customUrl.startsWith("@")
      ? channelData.snippet.customUrl
      : `@${channelData.snippet.customUrl}`
    : null;
  const subscriberCount = parseInt(channelData.statistics.subscriberCount ?? "0");
  const totalVideos = parseInt(channelData.statistics.videoCount ?? "0");
  const viewCount = parseInt(channelData.statistics.viewCount ?? "0");

  let analysis;
  try {
    analysis = await prisma.channelAnalysis.create({
      data: {
        channelUrl: url,
        channelId,
        channelName,
        channelImage,
        channelHandle,
        subscriberCount,
        totalVideos,
        viewCount,
        reportData: JSON.stringify(reportData),
        aiInsights: JSON.stringify(aiInsights),
      },
    });
  } catch {
    return { status: "error", error: "Error al guardar el análisis. Intenta de nuevo." };
  }

  return {
    status: "success",
    data: {
      id: analysis.id,
      channelName,
      channelImage,
      channelHandle,
      subscriberCount,
      totalVideos,
      viewCount,
      reportData,
      aiInsights,
      createdAt: analysis.createdAt.toISOString(),
    },
  };
}
