import OpenAI from "openai";
import { buildScriptPrompt, type VideoContext } from "@/lib/prompts/script-generator";
import type { ScriptDuration } from "@/features/scripts/types";

function getOpenAI(): OpenAI {
  return new OpenAI({ apiKey: process.env.OPENAI_API_KEY });
}

export async function generateScript(
  topic: string,
  duration: ScriptDuration,
  videoContext?: VideoContext
): Promise<AsyncIterable<OpenAI.Chat.Completions.ChatCompletionChunk>> {
  const client = getOpenAI();
  const { system, user } = buildScriptPrompt(topic, duration, videoContext);

  const maxTokens: Record<ScriptDuration, number> = {
    SHORT: 600,
    MEDIUM: 2000,
    LONG: 3500,
    EXTRA_LONG: 6000,
    MARATHON_5H: 10000,
    MARATHON_10H: 14000,
  };

  const stream = await client.chat.completions.create({
    model: "gpt-4o-mini",
    messages: [
      { role: "system", content: system },
      { role: "user", content: user },
    ],
    temperature: duration === "MARATHON_5H" || duration === "MARATHON_10H" ? 0.75 : 0.82,
    max_tokens: maxTokens[duration],
    stream: true,
  });

  return stream;
}
