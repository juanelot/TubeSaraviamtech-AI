"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { ScriptListItem } from "../types";

const PAGE_SIZE = 20;

async function fetchHistory(offset: number): Promise<{ scripts: ScriptListItem[]; total: number }> {
  const res = await fetch(`/api/scripts/history?limit=${PAGE_SIZE}&offset=${offset}`);
  if (!res.ok) throw new Error("Error al cargar el historial.");
  return res.json();
}

export function useScriptHistory() {
  const [offset, setOffset] = useState(0);
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["script-history", offset],
    queryFn: () => fetchHistory(offset),
  });

  const scripts = query.data?.scripts ?? [];
  const total = query.data?.total ?? 0;
  const hasMore = offset + PAGE_SIZE < total;

  function loadMore() {
    setOffset((prev) => prev + PAGE_SIZE);
  }

  function invalidate() {
    queryClient.invalidateQueries({ queryKey: ["script-history"] });
  }

  return { scripts, total, hasMore, loadMore, isLoading: query.isLoading, error: query.error, invalidate };
}
