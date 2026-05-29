export interface TopVideo {
  videoId: string;
  title: string;
  thumbnailUrl: string;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  durationSeconds: number;
  publishedAt: string; // ISO 8601
  engagementRate: number;
}

export interface ChannelReport {
  metrics: {
    averageViews: number;
    averageEngagementRate: number;
    publishFrequencyPerWeek: number;
    averageDurationSeconds: number;
    bestPublishDay: string;
    viralThreshold: number;
  };
  topVideos: TopVideo[];
  publishDayDistribution: Record<string, number>;
  dominantKeywords: string[];
  dominantNiches: string[];
  averageTitleLength: number;
  titlesWithNumbers: number;
  titlesWithQuestions: number;
}

export interface AIInsight {
  id: string;
  category: "titles" | "duration" | "schedule" | "engagement" | "content" | "growth";
  observation: string;
  recommendation: string;
  confidence: "high" | "medium" | "low";
  dataPoints: string[];
}

export type AnalyzeStatus = "idle" | "loading" | "success" | "error" | "rate_limited";

export interface RateLimitInfo {
  remaining: number;
  resetAt: string;
  limit: number;
}

export interface ChannelAnalysisResult {
  id: string;
  channelName: string;
  channelImage: string | null;
  channelHandle: string | null;
  subscriberCount: number;
  totalVideos: number;
  viewCount: number;
  reportData: ChannelReport;
  aiInsights: AIInsight[];
  createdAt: string;
}

export interface AnalyzeState {
  status: AnalyzeStatus;
  data?: ChannelAnalysisResult;
  error?: string;
  rateLimitInfo?: RateLimitInfo;
}
