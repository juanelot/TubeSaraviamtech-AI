"use server";

import { signIn, signOut } from "@/auth";
import { LoginSchema } from "@/features/auth/lib/schemas";
import { checkRateLimit } from "@/features/auth/lib/rate-limit";
import type { ActionResult } from "@/features/auth/types";
import { AuthError } from "next-auth";

export async function loginWithCredentials(formData: FormData): Promise<ActionResult> {
  const raw = {
    email: formData.get("email"),
    password: formData.get("password"),
  };

  const parsed = LoginSchema.safeParse(raw);
  if (!parsed.success) {
    return { success: false, error: "INVALID_CREDENTIALS" };
  }

  const { email, password } = parsed.data;

  const rateLimit = await checkRateLimit(`login:${email}`);
  if (!rateLimit.success) {
    return { success: false, error: "RATE_LIMITED", retryAfter: rateLimit.retryAfter };
  }

  try {
    await signIn("credentials", { email, password, redirectTo: "/dashboard" });
    return { success: true, redirectTo: "/dashboard" };
  } catch (error) {
    if (error instanceof AuthError) {
      return { success: false, error: "INVALID_CREDENTIALS" };
    }
    // signIn throws a redirect — re-throw it so Next.js handles the redirect
    throw error;
  }
}

export async function logout(): Promise<void> {
  await signOut({ redirectTo: "/login" });
}
