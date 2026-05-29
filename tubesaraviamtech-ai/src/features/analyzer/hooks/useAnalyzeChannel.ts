"use client";

import { useActionState } from "react";
import { analyzeChannel } from "../actions/analyzeChannel";
import type { AnalyzeState } from "../types";

const initialState: AnalyzeState = { status: "idle" };

export function useAnalyzeChannel() {
  const [state, formAction, isPending] = useActionState(analyzeChannel, initialState);
  return { state, formAction, isPending };
}
