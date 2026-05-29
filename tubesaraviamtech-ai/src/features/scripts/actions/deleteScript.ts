"use server";

import { prisma } from "@/lib/prisma";

export async function deleteScript(id: string): Promise<{ success: boolean; error?: string }> {
  try {
    await prisma.script.delete({ where: { id } });
    return { success: true };
  } catch {
    return { success: false, error: "No se pudo eliminar el guión." };
  }
}
