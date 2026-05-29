"use server";

import { prisma } from "@/lib/prisma";
import { RegisterSchema } from "@/features/auth/lib/schemas";
import { hashPassword } from "@/features/auth/lib/password";
import { checkRateLimit } from "@/features/auth/lib/rate-limit";
import { signIn } from "@/auth";
import type { ActionResult } from "@/features/auth/types";

export async function registerUser(formData: FormData): Promise<ActionResult> {
  const raw = {
    name: formData.get("name"),
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const parsed = RegisterSchema.safeParse(raw);
  if (!parsed.success) {
    const fields: Record<string, string> = {};
    parsed.error.issues.forEach((e) => {
      if (e.path[0]) fields[String(e.path[0])] = e.message;
    });
    return { success: false, error: "VALIDATION_ERROR", fields };
  }

  const { name, email, password } = parsed.data;

  const rateLimit = await checkRateLimit(`register:${email}`);
  if (!rateLimit.success) {
    return { success: false, error: "RATE_LIMITED", retryAfter: rateLimit.retryAfter };
  }

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return { success: false, error: "EMAIL_EXISTS" };
  }

  const hashedPassword = await hashPassword(password);
  await prisma.user.create({
    data: { name, email, password: hashedPassword, plan: "FREE" },
  });

  await signIn("credentials", { email, password, redirectTo: "/dashboard" });
  return { success: true, redirectTo: "/dashboard" };
}
