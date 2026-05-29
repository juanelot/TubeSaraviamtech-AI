"use client";

import { useSession as useNextAuthSession } from "next-auth/react";
import type { SessionUser } from "@/features/auth/types";

export function useSession() {
  const { data, status, update } = useNextAuthSession();

  const user: SessionUser | null = data?.user
    ? {
        id: data.user.id as string,
        name: data.user.name ?? null,
        email: data.user.email!,
        image: data.user.image ?? null,
        plan: ((data.user as { plan?: string }).plan ?? "FREE") as SessionUser["plan"],
      }
    : null;

  return { user, status, update };
}
