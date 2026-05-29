import OpenAI from "openai";
import { CHANNEL_ANALYSIS_PROMPT } from "@/lib/prompts/channel-analyzer";
import type { ChannelReport, AIInsight } from "@/features/analyzer/types";

function getOpenAI(): OpenAI {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export async function generateChannelInsights(
  report: ChannelReport,
  channelName: string
): Promise<AIInsight[]> {
  const client = getOpenAI();

  const channelData = JSON.stringify({
    channelName,
    metrics: report.metrics,
    topVideos: report.topVideos.map((v) => ({
      title: v.title,
      viewCount: v.viewCount,
      likeCount: v.likeCount,
      commentCount: v.commentCount,
      durationSeconds: v.durationSeconds,
      publishedAt: v.publishedAt,
      engagementRate: v.engagementRate,
    })),
    publishDayDistribution: report.publishDayDistribution,
    dominantKeywords: report.dominantKeywords,
    averageTitleLength: report.averageTitleLength,
    titlesWithNumbers: report.titlesWithNumbers,
    titlesWithQuestions: report.titlesWithQuestions,
  });

  const prompt = CHANNEL_ANALYSIS_PROMPT.replace("{CHANNEL_DATA}", channelData);

  const response = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      {
        role: "system",
        content: "You are a YouTube analytics expert. Always respond with valid JSON only — no markdown, no explanation, just the raw JSON array.",
      },
      { role: "user", content: prompt },
    ],
    temperature: 0.7,
    max_tokens: 2000,
    response_format: { type: "json_object" },
  });

  const content = response.choices[0]?.message?.content ?? "{}";

  let parsed: unknown;
  try {
    parsed = JSON.parse(content);
  } catch {
    console.error("[channelInsights] JSON parse failed:", content.slice(0, 200));
    return [];
  }

  // Model may wrap array in an object key
  if (Array.isArray(parsed)) return parsed as AIInsight[];
  if (parsed && typeof parsed === "object") {
    const values = Object.values(parsed as Record<string, unknown>);
    const arr = values.find(Array.isArray);
    if (arr) return arr as AIInsight[];
  }
  return [];
}
