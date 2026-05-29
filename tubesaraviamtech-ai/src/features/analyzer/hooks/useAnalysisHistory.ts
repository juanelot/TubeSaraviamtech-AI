"use client";

import { useQuery } from "@tanstack/react-query";

export interface AnalysisListItem {
  id: string;
  channelName: string;
  channelImage: string | null;
  channelHandle: string | null;
  subscriberCount: number;
  totalVideos: number;
  createdAt: string;
}

interface HistoryResponse {
  analyses: AnalysisListItem[];
  total: number;
  page: number;
  totalPages: number;
}

export function useAnalysisHistory(page = 1) {
  return useQuery<HistoryResponse>({
    queryKey: ["analysis-history", page],
    queryFn: async () => {
      const res = await fetch(`/api/analyzer/channel/history?page=${page}&limit=10`);
      if (!res.ok) throw new Error("Failed to fetch history");
      const json = await res.json();
      return json.data as HistoryResponse;
    },
    staleTime: 30_000,
  });
}
