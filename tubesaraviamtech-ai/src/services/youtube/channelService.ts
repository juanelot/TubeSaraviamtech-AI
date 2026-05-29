import { youtube } from "./client";
import { Redis } from "@upstash/redis";
import type { ParsedYouTubeUrl, YouTubeChannel, YouTubeVideo } from "./types";
import type { ChannelReport, TopVideo } from "@/features/analyzer/types";

// --- URL Parser ---

export function parseYouTubeUrl(url: string): ParsedYouTubeUrl {
  try {
    const u = new URL(url.trim());
    const hostname = u.hostname.replace(/^www\./, "");
    if (hostname !== "youtube.com" && hostname !== "youtu.be") {
      return { type: "invalid", value: "" };
    }
    const path = u.pathname;

    // /watch?v=VIDEO_ID
    if (path === "/watch" && u.searchParams.get("v")) {
      return { type: "video", value: u.searchParams.get("v")! };
    }
    // /channel/UCxxxxxx
    const channelMatch = path.match(/^\/channel\/(UC[\w-]{22})/);
    if (channelMatch) return { type: "channel_id", value: channelMatch[1] };
    // /@handle
    const handleMatch = path.match(/^\/@([\w.-]+)/);
    if (handleMatch) return { type: "handle", value: handleMatch[1] };
    // /c/name
    const customMatch = path.match(/^\/c\/([\w.-]+)/);
    if (customMatch) return { type: "custom", value: customMatch[1] };
    // /user/name
    const userMatch = path.match(/^\/user\/([\w.-]+)/);
    if (userMatch) return { type: "username", value: userMatch[1] };

    return { type: "invalid", value: "" };
  } catch {
    return { type: "invalid", value: "" };
  }
}

// --- Channel ID Resolution ---

export async function resolveChannelId(parsed: ParsedYouTubeUrl): Promise<string | null> {
  if (parsed.type === "invalid") return null;

  if (parsed.type === "channel_id") return parsed.value;

  if (parsed.type === "video") {
    const res = await youtube.videos.list({ part: ["snippet"], id: [parsed.value] });
    return res.data.items?.[0]?.snippet?.channelId ?? null;
  }

  let res;
  if (parsed.type === "handle") {
    res = await youtube.channels.list({ part: ["id"], forHandle: parsed.value, maxResults: 1 });
  } else {
    res = await youtube.channels.list({ part: ["id"], forUsername: parsed.value, maxResults: 1 });
  }
  return res.data.items?.[0]?.id ?? null;
}

// --- Redis Cache ---

function getRedis(): Redis | null {
  const url = process.env.UPSTASH_REDIS_REST_URL;
  const token = process.env.UPSTASH_REDIS_REST_TOKEN;
  if (!url || !token) return null;
  return new Redis({ url, token });
}

async function getCached<T>(key: string): Promise<T | null> {
  const redis = getRedis();
  if (!redis) return null;
  try {
    const val = await redis.get<T>(key);
    return val ?? null;
  } catch {
    return null;
  }
}

async function setCache<T>(key: string, value: T, ttlSeconds: number): Promise<void> {
  const redis = getRedis();
  if (!redis) return;
  try {
    await redis.set(key, value, { ex: ttlSeconds });
  } catch {
    // Cache write failure is non-fatal
  }
}

// --- ISO 8601 duration → seconds ---

function parseDuration(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  return (parseInt(match[1] ?? "0") * 3600) + (parseInt(match[2] ?? "0") * 60) + parseInt(match[3] ?? "0");
}

// --- Fetch Channel Data ---

export async function fetchChannelData(channelId: string): Promise<YouTubeChannel | null> {
  const cacheKey = `yt:channel:${channelId}`;
  const cached = await getCached<YouTubeChannel>(cacheKey);
  if (cached) return cached;

  const res = await youtube.channels.list({
    part: ["snippet", "statistics", "contentDetails"],
    id: [channelId],
  });

  const channel = res.data.items?.[0];
  if (!channel?.id) return null;

  const data: YouTubeChannel = {
    id: channel.id,
    snippet: {
      title: channel.snippet?.title ?? "",
      description: channel.snippet?.description ?? "",
      customUrl: channel.snippet?.customUrl ?? undefined,
      thumbnails: channel.snippet?.thumbnails as YouTubeChannel["snippet"]["thumbnails"],
      publishedAt: channel.snippet?.publishedAt ?? undefined,
    },
    statistics: {
      viewCount: channel.statistics?.viewCount ?? undefined,
      subscriberCount: channel.statistics?.subscriberCount ?? undefined,
      videoCount: channel.statistics?.videoCount ?? undefined,
      hiddenSubscriberCount: channel.statistics?.hiddenSubscriberCount ?? undefined,
    },
    contentDetails: {
      relatedPlaylists: {
        uploads: channel.contentDetails?.relatedPlaylists?.uploads ?? undefined,
      },
    },
  };

  await setCache(cacheKey, data, 6 * 3600);
  return data;
}

// --- Fetch Top Videos ---

export async function fetchTopVideos(channelId: string, uploadsPlaylistId: string): Promise<YouTubeVideo[]> {
  const cacheKey = `yt:videos:${channelId}`;
  const cached = await getCached<YouTubeVideo[]>(cacheKey);
  if (cached) return cached;

  // Get up to 50 video IDs from the uploads playlist
  const playlistRes = await youtube.playlistItems.list({
    part: ["contentDetails"],
    playlistId: uploadsPlaylistId,
    maxResults: 50,
  });

  const videoIds = (playlistRes.data.items ?? [])
    .map((item) => item.contentDetails?.videoId)
    .filter(Boolean) as string[];

  if (videoIds.length === 0) return [];

  const videoRes = await youtube.videos.list({
    part: ["snippet", "statistics", "contentDetails"],
    id: videoIds,
  });

  const videos: YouTubeVideo[] = (videoRes.data.items ?? []).map((v) => ({
    id: v.id!,
    snippet: {
      title: v.snippet?.title ?? "",
      publishedAt: v.snippet?.publishedAt ?? "",
      channelId: v.snippet?.channelId ?? "",
      thumbnails: v.snippet?.thumbnails as YouTubeVideo["snippet"]["thumbnails"],
      tags: v.snippet?.tags ?? undefined,
    },
    statistics: {
      viewCount: v.statistics?.viewCount ?? undefined,
      likeCount: v.statistics?.likeCount ?? undefined,
      commentCount: v.statistics?.commentCount ?? undefined,
    },
    contentDetails: {
      duration: v.contentDetails?.duration ?? undefined,
    },
  }));

  await setCache(cacheKey, videos, 6 * 3600);
  return videos;
}

// --- Calculate Metrics ---

export function calculateMetrics(channel: YouTubeChannel, videos: YouTubeVideo[]): ChannelReport {
  const topVideos: TopVideo[] = videos
    .map((v) => {
      const views = parseInt(v.statistics.viewCount ?? "0");
      const likes = parseInt(v.statistics.likeCount ?? "0");
      const comments = parseInt(v.statistics.commentCount ?? "0");
      const duration = parseDuration(v.contentDetails.duration ?? "");
      const engagement = views > 0 ? (likes + comments) / views : 0;
      return {
        videoId: v.id,
        title: v.snippet.title,
        thumbnailUrl:
          v.snippet.thumbnails?.medium?.url ??
          v.snippet.thumbnails?.default?.url ??
          "",
        viewCount: views,
        likeCount: likes,
        commentCount: comments,
        durationSeconds: duration,
        publishedAt: v.snippet.publishedAt,
        engagementRate: engagement,
      };
    })
    .sort((a, b) => b.viewCount - a.viewCount)
    .slice(0, 10);

  const allViews = topVideos.map((v) => v.viewCount);
  const averageViews = allViews.length > 0 ? Math.round(allViews.reduce((a, b) => a + b, 0) / allViews.length) : 0;
  const averageEngagementRate =
    topVideos.length > 0
      ? topVideos.reduce((a, v) => a + v.engagementRate, 0) / topVideos.length
      : 0;
  const averageDurationSeconds =
    topVideos.length > 0
      ? Math.round(topVideos.reduce((a, v) => a + v.durationSeconds, 0) / topVideos.length)
      : 0;

  // Publish frequency (videos / week based on last 50 raw videos span)
  const dates = videos.map((v) => new Date(v.snippet.publishedAt).getTime()).filter(Boolean).sort((a, b) => a - b);
  let publishFrequencyPerWeek = 0;
  if (dates.length >= 2) {
    const spanMs = dates[dates.length - 1] - dates[0];
    const spanWeeks = spanMs / (1000 * 60 * 60 * 24 * 7);
    publishFrequencyPerWeek = spanWeeks > 0 ? Math.round((dates.length / spanWeeks) * 10) / 10 : 0;
  }

  // Publish day distribution
  const days = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const publishDayDistribution: Record<string, number> = {};
  days.forEach((d) => (publishDayDistribution[d] = 0));
  videos.forEach((v) => {
    if (v.snippet.publishedAt) {
      const day = days[new Date(v.snippet.publishedAt).getDay()];
      publishDayDistribution[day]++;
    }
  });
  const bestPublishDay = Object.entries(publishDayDistribution).sort((a, b) => b[1] - a[1])[0]?.[0] ?? "Unknown";

  // Viral threshold = 2× average views
  const viralThreshold = averageViews * 2;

  // Keywords from titles (simple word frequency)
  const stopwords = new Set(["de", "la", "el", "en", "y", "a", "que", "the", "of", "to", "a", "is", "in", "and", "for"]);
  const wordFreq: Record<string, number> = {};
  videos.forEach((v) => {
    v.snippet.title.toLowerCase().split(/\W+/).forEach((word) => {
      if (word.length > 3 && !stopwords.has(word)) {
        wordFreq[word] = (wordFreq[word] ?? 0) + 1;
      }
    });
  });
  const dominantKeywords = Object.entries(wordFreq)
    .sort((a, b) => b[1] - a[1])
    .slice(0, 10)
    .map(([word]) => word);

  // Title stats
  const averageTitleLength = Math.round(
    topVideos.reduce((a, v) => a + v.title.length, 0) / (topVideos.length || 1)
  );
  const titlesWithNumbers = topVideos.filter((v) => /\d/.test(v.title)).length;
  const titlesWithQuestions = topVideos.filter((v) => v.title.includes("?")).length;

  return {
    metrics: {
      averageViews,
      averageEngagementRate,
      publishFrequencyPerWeek,
      averageDurationSeconds,
      bestPublishDay,
      viralThreshold,
    },
    topVideos,
    publishDayDistribution,
    dominantKeywords,
    dominantNiches: [],
    averageTitleLength,
    titlesWithNumbers,
    titlesWithQuestions,
  };
}
