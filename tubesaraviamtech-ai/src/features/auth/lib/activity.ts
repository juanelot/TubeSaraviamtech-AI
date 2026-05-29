import { prisma } from "@/lib/prisma";
import type { ActionType } from "../types";

export async function logActivity(
  userId: string,
  actionType: ActionType,
  referenceId?: string
): Promise<void> {
  await prisma.activityLog.create({
    data: { userId, actionType, referenceId },
  });
}
