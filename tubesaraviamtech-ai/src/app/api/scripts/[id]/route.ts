import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";

export async function GET(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const script = await prisma.script.findUnique({ where: { id } });
  if (!script) {
    return NextResponse.json({ error: "Guión no encontrado." }, { status: 404 });
  }

  return NextResponse.json(script);
}

export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  const exists = await prisma.script.findUnique({ where: { id }, select: { id: true } });
  if (!exists) {
    return NextResponse.json({ error: "Guión no encontrado." }, { status: 404 });
  }

  await prisma.script.delete({ where: { id } });
  return NextResponse.json({ success: true });
}
