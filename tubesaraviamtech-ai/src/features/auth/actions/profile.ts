"use server";

import { auth } from "@/auth";
import { prisma } from "@/lib/prisma";
import { UpdateProfileSchema } from "@/features/auth/lib/schemas";
import { uploadAvatar } from "@/features/auth/lib/avatar";
import type { ActionResult } from "@/features/auth/types";

export async function updateProfile(formData: FormData): Promise<ActionResult<{ name: string | null; image: string | null }>> {
  const session = await auth();
  if (!session?.user?.id) {
    return { success: false, error: "UNAUTHENTICATED" };
  }

  const userId = session.user.id;
  const rawName = formData.get("name");
  const avatarFile = formData.get("avatar");

  const parsed = UpdateProfileSchema.safeParse({ name: rawName || undefined });
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    parsed.error.issues.forEach((e) => {
      if (e.path[0]) fields[String(e.path[0])] = e.message;
    });
    return { success: false, error: "VALIDATION_ERROR", fields };
  }

  let imageUrl: string | undefined;

  if (avatarFile instanceof File && avatarFile.size > 0) {
    const result = await uploadAvatar(avatarFile, userId);
    if ("error" in result) {
      return { success: false, error: result.error };
    }
    imageUrl = result.url;
  }

  const updated = await prisma.user.update({
    where: { id: userId },
    data: {
      ...(parsed.data.name !== undefined && { name: parsed.data.name }),
      ...(imageUrl !== undefined && { image: imageUrl }),
    },
    select: { name: true, image: true },
  });

  return { success: true, data: updated };
}

export async function getActivityHistory(userId: string) {
  return prisma.activityLog.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    take: 50,
  });
}
