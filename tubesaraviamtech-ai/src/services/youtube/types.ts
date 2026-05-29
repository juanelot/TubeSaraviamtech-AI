export interface YouTubeChannelSnippet {
  title: string;
  description: string;
  customUrl?: string;
  thumbnails?: {
    default?: { url: string };
    medium?: { url: string };
    high?: { url: string };
  };
  country?: string;
  publishedAt?: string;
}

export interface YouTubeChannelStatistics {
  viewCount?: string;
  subscriberCount?: string;
  videoCount?: string;
  hiddenSubscriberCount?: boolean;
}

export interface YouTubeChannel {
  id: string;
  snippet: YouTubeChannelSnippet;
  statistics: YouTubeChannelStatistics;
  contentDetails?: {
    relatedPlaylists?: {
      uploads?: string;
    };
  };
}

export interface YouTubeVideoSnippet {
  title: string;
  publishedAt: string;
  channelId: string;
  thumbnails?: {
    default?: { url: string };
    medium?: { url: string };
    high?: { url: string };
  };
  tags?: string[];
  categoryId?: string;
}

export interface YouTubeVideoStatistics {
  viewCount?: string;
  likeCount?: string;
  commentCount?: string;
}

export interface YouTubeVideoContentDetails {
  duration?: string; // ISO 8601 duration e.g. PT8M30S
}

export interface YouTubeVideo {
  id: string;
  snippet: YouTubeVideoSnippet;
  statistics: YouTubeVideoStatistics;
  contentDetails: YouTubeVideoContentDetails;
}

export interface ParsedYouTubeUrl {
  type: "channel_id" | "handle" | "username" | "custom" | "video" | "invalid";
  value: string;
}
