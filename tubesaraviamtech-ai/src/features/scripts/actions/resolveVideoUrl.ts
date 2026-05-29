"use server";

import { youtube } from "@/services/youtube/client";

function extractVideoId(url: string): string | null {
  try {
    const parsed = new URL(url);
    if (parsed.hostname === "youtu.be") {
      return parsed.pathname.slice(1).split("?")[0] || null;
    }
    if (parsed.hostname.includes("youtube.com")) {
      return parsed.searchParams.get("v");
    }
    return null;
  } catch {
    return null;
  }
}

export async function resolveVideoUrl(url: string): Promise<{
  topic: string;
  videoTitle: string;
  videoThumb: string;
} | null> {
  const videoId = extractVideoId(url);
  if (!videoId) return null;

  try {
    const response = await youtube.videos.list({
      part: ["snippet"],
      id: [videoId],
    });

    const video = response.data.items?.[0];
    if (!video?.snippet) return null;

    const { title, thumbnails } = video.snippet;
    if (!title) return null;

    const thumb =
      thumbnails?.medium?.url ??
      thumbnails?.default?.url ??
      `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`;

    return {
      topic: title,
      videoTitle: title,
      videoThumb: thumb ?? `https://img.youtube.com/vi/${videoId}/mqdefault.jpg`,
    };
  } catch {
    return null;
  }
}
