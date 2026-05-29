export type ScriptDuration = "SHORT" | "MEDIUM" | "LONG" | "EXTRA_LONG" | "MARATHON_5H" | "MARATHON_10H";

export interface GeneratedScript {
  id: string;
  topic: string;
  sourceUrl?: string | null;
  sourceVideoTitle?: string | null;
  sourceVideoThumb?: string | null;
  duration: ScriptDuration;
  content: string;
  wordCount: number;
  createdAt: string;
}

export interface GenerateScriptState {
  status: "idle" | "loading" | "streaming" | "success" | "error";
  data?: GeneratedScript;
  error?: string;
}

export interface ScriptListItem {
  id: string;
  topic: string;
  duration: ScriptDuration;
  wordCount: number;
  sourceVideoTitle?: string | null;
  sourceVideoThumb?: string | null;
  createdAt: string;
}
