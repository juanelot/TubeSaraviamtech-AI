import { NextRequest } from "next/server";
import { z } from "zod";
import { generateScript } from "@/services/ai/scriptGenerator";
import { prisma } from "@/lib/prisma";

const bodySchema = z.object({
  topic: z.string().min(3).max(200),
  duration: z.enum(["SHORT", "MEDIUM", "LONG", "EXTRA_LONG", "MARATHON_5H", "MARATHON_10H"]).default("MEDIUM"),
  sourceUrl: z.string().url().optional().nullable(),
  sourceVideoTitle: z.string().optional().nullable(),
  sourceVideoThumb: z.string().optional().nullable(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return new Response(JSON.stringify({ error: "Cuerpo de solicitud inválido." }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    const firstError = parsed.error.issues[0]?.message ?? "Datos inválidos.";
    return new Response(JSON.stringify({ error: firstError }), {
      status: 400,
      headers: { "Content-Type": "application/json" },
    });
  }

  const { topic, duration, sourceUrl, sourceVideoTitle, sourceVideoThumb } = parsed.data;

  const encoder = new TextEncoder();

  const stream = new ReadableStream({
    async start(controller) {
      const send = (data: object) => {
        controller.enqueue(encoder.encode(`data: ${JSON.stringify(data)}\n\n`));
      };

      let fullContent = "";

      try {
        const aiStream = await generateScript(topic, duration);

        for await (const chunk of aiStream) {
          const text = chunk.choices[0]?.delta?.content ?? "";
          if (text) {
            fullContent += text;
            send({ type: "chunk", text });
          }
        }

        const wordCount = fullContent
          .trim()
          .split(/\s+/)
          .filter(Boolean).length;

        const script = await prisma.script.create({
          data: {
            topic,
            duration,
            content: fullContent,
            wordCount,
            sourceUrl: sourceUrl ?? null,
            sourceVideoTitle: sourceVideoTitle ?? null,
            sourceVideoThumb: sourceVideoThumb ?? null,
          },
        });

        send({ type: "done", scriptId: script.id, wordCount });
      } catch (err) {
        console.error("[generate] Error:", err);
        send({ type: "error", error: "Error al generar el guión." });
      } finally {
        controller.close();
      }
    },
  });

  return new Response(stream, {
    headers: {
      "Content-Type": "text/event-stream",
      "Cache-Control": "no-cache",
      Connection: "keep-alive",
    },
  });
}
