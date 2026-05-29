"use server";

import { Resend } from "resend";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/features/auth/lib/password";
import { createPasswordResetToken, validateResetToken, markTokenUsed } from "@/features/auth/lib/tokens";
import { checkRateLimit } from "@/features/auth/lib/rate-limit";
import { ForgotPasswordSchema, ResetPasswordSchema } from "@/features/auth/lib/schemas";
import { PasswordResetEmail } from "../../../../emails/PasswordResetEmail";
import type { ActionResult } from "@/features/auth/types";

const resend = new Resend(process.env.RESEND_API_KEY);

export async function requestPasswordReset(formData: FormData): Promise<ActionResult> {
  const raw = { email: formData.get("email") };
  const parsed = ForgotPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    // Always return success to prevent enumeration (FR-013)
    return { success: true };
  }

  const { email } = parsed.data;

  const rateLimit = await checkRateLimit(`reset-request:${email}`);
  if (!rateLimit.success) {
    return { success: false, error: "RATE_LIMITED", retryAfter: rateLimit.retryAfter };
  }

  const user = await prisma.user.findUnique({ where: { email } });

  if (user) {
    const token = await createPasswordResetToken(user.id);
    const baseUrl = process.env.AUTH_URL ?? "http://localhost:3000";
    const resetUrl = `${baseUrl}/reset-password?token=${token}`;

    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL ?? "noreply@tubesaraviamtech.ai",
      to: email,
      subject: "Reset your TubeSaraviamtech AI password",
      react: PasswordResetEmail({ resetUrl }),
    });
  }

  // Always return success (FR-013 anti-enumeration)
  return { success: true };
}

export async function resetPassword(formData: FormData): Promise<ActionResult> {
  const raw = {
    token: formData.get("token"),
    password: formData.get("password"),
  };

  const parsed = ResetPasswordSchema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    parsed.error.issues.forEach((e) => {
      if (e.path[0]) fields[String(e.path[0])] = e.message;
    });
    return { success: false, error: "VALIDATION_ERROR", fields };
  }

  const { token, password } = parsed.data;
  const result = await validateResetToken(token);

  if (!result.valid) {
    return { success: false, error: result.error! };
  }

  const hashedPassword = await hashPassword(password);
  await prisma.user.update({
    where: { id: result.userId! },
    data: { password: hashedPassword },
  });
  await markTokenUsed(token);

  return { success: true, redirectTo: "/login" };
}
