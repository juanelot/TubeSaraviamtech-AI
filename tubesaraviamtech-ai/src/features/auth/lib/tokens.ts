import { randomUUID } from "crypto";
import { prisma } from "@/lib/prisma";

export function generateResetToken(): string {
  return randomUUID();
}

export async function createPasswordResetToken(userId: string): Promise<string> {
  const token = generateResetToken();
  const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

  // Invalidate any existing unused tokens for this user
  await prisma.passwordResetToken.updateMany({
    where: { userId, usedAt: null },
    data: { usedAt: new Date() },
  });

  await prisma.passwordResetToken.create({
    data: { token, userId, expiresAt },
  });

  return token;
}

export async function validateResetToken(token: string) {
  const record = await prisma.passwordResetToken.findUnique({
    where: { token },
  });

  if (!record) return { valid: false, error: "TOKEN_INVALID" as const };
  if (record.usedAt) return { valid: false, error: "TOKEN_USED" as const };
  if (record.expiresAt < new Date()) return { valid: false, error: "TOKEN_EXPIRED" as const };

  return { valid: true, userId: record.userId };
}

export async function markTokenUsed(token: string): Promise<void> {
  await prisma.passwordResetToken.update({
    where: { token },
    data: { usedAt: new Date() },
  });
}
