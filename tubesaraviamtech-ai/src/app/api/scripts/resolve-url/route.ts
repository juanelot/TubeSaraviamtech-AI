import { NextRequest, NextResponse } from "next/server";
import { z } from "zod";
import { resolveVideoUrl } from "@/features/scripts/actions/resolveVideoUrl";

const bodySchema = z.object({
  url: z.string().url(),
});

export async function POST(req: NextRequest) {
  let body: unknown;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Cuerpo inválido." }, { status: 400 });
  }

  const parsed = bodySchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json({ error: "URL inválida." }, { status: 400 });
  }

  const result = await resolveVideoUrl(parsed.data.url);
  if (!result) {
    return NextResponse.json({ error: "No se pudo obtener información del video." }, { status: 404 });
  }

  return NextResponse.json(result);
}
